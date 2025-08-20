
interface BackendResponse {
    type: 'log' | 'error' | 'save_file_request' | string; // Allow for other types from backend
    payload: any; 
}

const BACKEND_URL = 'http://localhost:3001/api/mystra';

class BackendService {
    public async sendMessage(message: string): Promise<BackendResponse> {
        console.log(`[BackendService] Sending to ${BACKEND_URL}: "${message}"`);

        try {
            const response = await fetch(BACKEND_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ command: message }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Server responded with ${response.status}: ${errorText}`);
            }

            const data: BackendResponse = await response.json();
            console.log('[BackendService] Received:', data);
            return data;
        } catch (error: any) {
            console.error('[BackendService] Network or fetch error:', error);
            // Return a structured error message for the console
            const errorMessage = error.message.includes('Failed to fetch') 
              ? 'Connection to backend server failed. Is it running?'
              : error.message;

            return {
                type: 'error',
                payload: errorMessage,
            };
        }
    }
}

export const backendService = new BackendService();
