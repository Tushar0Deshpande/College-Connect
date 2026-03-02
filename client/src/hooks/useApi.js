import { useState, useEffect, useRef } from 'react';

/**
 * A custom hook to handle API calls, loading, and error states.
 * @param {Function} apiFunc - The function that makes the API call (e.g., api.getPosts).
 * @returns {Object} - An object containing the fetched data, loading state, setData, and any error.
 */
export const useApi = (apiFunc) => {
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const apiFuncRef = useRef(apiFunc);

    useEffect(() => {
        apiFuncRef.current = apiFunc;
    }, [apiFunc]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true);
                const result = await apiFuncRef.current();
                setData(result);
            } catch (err) {
                setError(err);
                console.error("API call failed:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []); // Run only once on mount

    return { data, setData, isLoading, error };
};