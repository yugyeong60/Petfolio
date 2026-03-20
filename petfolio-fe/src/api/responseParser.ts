import { ApiError } from './types';

export const parseResponse = async <T>(response: Response): Promise<T> => {
    if (!response.ok) {
        let errorData;
        try {
            errorData = await response.json();
        } catch {
            errorData = await response.text();
        }
        throw new ApiError(response.status, response.statusText, errorData);
    }

    const text = await response.text();
    if (!text) {
        return {} as T;
    }

    return JSON.parse(text) as T;
};
