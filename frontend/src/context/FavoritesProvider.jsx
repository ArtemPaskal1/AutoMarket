//@ts-nocheck
import { useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from './AuthContext';
import { FavoritesContext } from './FavoritesContext';

function FavoritesProvider({ children }) {
    const { user, isLoading: isAuthLoading } = useContext(AuthContext);
    const userId = user?.id || null;

    const [guestFavoriteIds, setGuestFavoriteIds] = useState(() => {
        try {
            const result = localStorage.getItem('favorites');

            if (!result) {
                return [];
            }

            const data = JSON.parse(result);

            return Array.isArray(data)
                ? [
                      ...new Set(
                          data
                              .filter((id) => typeof id === 'string' || typeof id === 'number')
                              .map((id) =>
                                  typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id) ? id.toLowerCase() : id
                              )
                      )
                  ]
                : [];
        } catch (error) {
            return [];
        }
    });
    const [accountFavoriteIds, setAccountFavoriteIds] = useState([]);
    const [accountUserId, setAccountUserId] = useState(null);
    const [isFavoritesLoading, setIsFavoritesLoading] = useState(true);
    const [isUpdatingFavorites, setIsUpdatingFavorites] = useState(false);
    const [favoritesError, setFavoritesError] = useState('');
    const [favoritesNotice, setFavoritesNotice] = useState('');
    const [retryCount, setRetryCount] = useState(0);

    const guestIdsRef = useRef(guestFavoriteIds);
    const requestRef = useRef(null);

    useEffect(() => {
        guestIdsRef.current = guestFavoriteIds;

        try {
            localStorage.setItem('favorites', JSON.stringify(guestFavoriteIds));
        } catch (error) {
            console.error('Could not save favorites in this browser.');
        }
    }, [guestFavoriteIds]);

    useEffect(() => {
        const request = { active: true, busy: false, userId };
        requestRef.current = request;

        setAccountFavoriteIds([]);
        setAccountUserId(null);
        setFavoritesError('');
        setFavoritesNotice('');
        setIsUpdatingFavorites(false);
        setIsFavoritesLoading(isAuthLoading || Boolean(userId));

        async function fetchFavorites() {
            try {
                const response = await fetch('/api/favorites', {
                    credentials: 'include'
                });
                const data = await response.json();

                if (!request.active) {
                    return;
                }

                if (!response.ok) {
                    setFavoritesError(data.message || 'Failed to load your favorites.');
                    return;
                }

                let loadedIds = data.favoriteIds;
                const guestIds = [...guestIdsRef.current];
                const validIds = guestIds.filter((id) => typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id));
                let skippedCount = guestIds.length - validIds.length;

                for (let index = 0; index < validIds.length; index += 100) {
                    const mergeResponse = await fetch('/api/favorites/merge', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({ ids: validIds.slice(index, index + 100) })
                    });
                    const mergeData = await mergeResponse.json();

                    if (!request.active) {
                        return;
                    }

                    if (!mergeResponse.ok) {
                        setFavoritesError(mergeData.message || 'Failed to sync your favorites. Please try again.');
                        return;
                    }

                    loadedIds = mergeData.favoriteIds;
                    skippedCount += mergeData.skippedIds.length;
                }

                setAccountFavoriteIds(loadedIds);
                setAccountUserId(userId);
                setGuestFavoriteIds((prev) => prev.filter((id) => !guestIds.includes(id)));

                if (skippedCount > 0) {
                    setFavoritesNotice(
                        'Some saved cars are no longer available and could not be added to your account.'
                    );
                }
            } catch (error) {
                if (request.active) {
                    setFavoritesError('Failed to connect with the server. Please try again later.');
                }
            } finally {
                if (request.active) {
                    setIsFavoritesLoading(false);
                }
            }
        }

        if (!isAuthLoading && userId) {
            fetchFavorites();
        }

        return () => {
            request.active = false;
        };
    }, [userId, isAuthLoading, retryCount]);

    const favoriteIds = isAuthLoading
        ? []
        : userId
          ? accountUserId === userId
              ? accountFavoriteIds
              : []
          : guestFavoriteIds;

    const isFavoritesDisabled =
        isAuthLoading || isFavoritesLoading || isUpdatingFavorites || Boolean(userId && accountUserId !== userId);

    async function updateAccountFavorites(requests) {
        const request = requestRef.current;

        if (isFavoritesDisabled || !request?.active || request.busy || request.userId !== userId) {
            return false;
        }

        request.busy = true;
        setIsUpdatingFavorites(true);
        setFavoritesError('');

        try {
            for (const item of requests) {
                const response = await fetch(`/api/favorites${item.path}`, {
                    method: item.method,
                    credentials: 'include',
                    headers: item.body ? { 'Content-Type': 'application/json' } : undefined,
                    body: item.body ? JSON.stringify(item.body) : undefined
                });
                const data = await response.json();

                if (!request.active) {
                    return false;
                }

                if (!response.ok) {
                    setFavoritesError(data.message || 'Failed to update your favorites.');
                    return false;
                }

                setAccountFavoriteIds(data.favoriteIds);
            }

            return true;
        } catch (error) {
            if (request.active) {
                setFavoritesError('Failed to connect with the server. Please try again later.');
            }

            return false;
        } finally {
            request.busy = false;

            if (request.active) {
                setIsUpdatingFavorites(false);
            }
        }
    }

    async function toggleFavorite(carId) {
        if (isFavoritesDisabled) {
            return false;
        }

        const id = typeof carId === 'string' ? carId.toLowerCase() : carId;

        if (!userId) {
            setGuestFavoriteIds((prev) => {
                if (prev.includes(id)) {
                    return prev.filter((savedId) => savedId !== id);
                }

                return [...prev, id];
            });

            return true;
        }

        if (typeof id !== 'string' || !/^[a-f0-9]{24}$/i.test(id)) {
            setFavoritesError('This car cannot be saved to your account. Please choose a car from the catalog.');
            return false;
        }

        return updateAccountFavorites([{ path: `/${id}`, method: favoriteIds.includes(id) ? 'DELETE' : 'PUT' }]);
    }

    async function removeFavorites(ids) {
        if (isFavoritesDisabled) {
            return false;
        }

        if (!userId) {
            setGuestFavoriteIds((prev) => prev.filter((id) => !ids.includes(id)));
            return true;
        }

        const requests = [];

        for (let index = 0; index < ids.length; index += 100) {
            requests.push({ path: '/remove', method: 'POST', body: { ids: ids.slice(index, index + 100) } });
        }

        return updateAccountFavorites(requests);
    }

    function retryFavorites() {
        if (isAuthLoading || isFavoritesLoading || isUpdatingFavorites || requestRef.current?.busy) {
            return;
        }

        setRetryCount((prev) => prev + 1);
    }

    return (
        <FavoritesContext.Provider
            value={{
                favoriteIds,
                toggleFavorite,
                removeFavorites,
                isFavoritesLoading: isAuthLoading || isFavoritesLoading,
                isUpdatingFavorites,
                isFavoritesDisabled,
                favoritesError,
                favoritesNotice,
                retryFavorites
            }}>
            {children}
        </FavoritesContext.Provider>
    );
}

export default FavoritesProvider;
