import { toast } from 'react-toastify';
import { useSession } from '@/hooks';

export interface CustomAspect {
  id: string;
  name: string;
  colorLight: string;
  colorDark: string;
  foregroundLight: string;
  foregroundDark: string;
}

export interface CreateAspectRequest {
  name: string;
  colorLight: string;
  colorDark: string;
  foregroundLight?: string;
  foregroundDark?: string;
}

export interface UpdateAspectRequest {
  name?: string;
  colorLight?: string;
  colorDark?: string;
  foregroundLight?: string;
  foregroundDark?: string;
}

/**
 * Fetch all custom aspects from the server.
 * Available to all authenticated users.
 */
export const fetchAspects = async (): Promise<CustomAspect[]> => {
  const { logout, token } = useSession.getState();

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/aspects`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 401) {
      logout();
      toast.error('Unauthorized');
      return [];
    }

    if (!response.ok) {
      toast.error(`Error fetching aspects - Status: ${response.status}`);
      return [];
    }

    return await response.json();
  } catch (error) {
    toast.error(`Error fetching aspects: ${(error as Error).message}`);
    return [];
  }
};

/**
 * Create a new custom aspect. Admin only.
 */
export const createAspect = async (
  aspect: CreateAspectRequest
): Promise<CustomAspect | null> => {
  const { logout, token } = useSession.getState();

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/aspects`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(aspect),
      }
    );

    if (response.status === 401) {
      logout();
      toast.error('Unauthorized');
      return null;
    }

    if (response.status === 403) {
      toast.error('Only administrators can create custom aspects');
      return null;
    }

    if (!response.ok) {
      const errorText = await response.text();
      toast.error(errorText || `Error creating aspect - Status: ${response.status}`);
      return null;
    }

    toast.success(`Aspect "${aspect.name}" created successfully`);
    return await response.json();
  } catch (error) {
    toast.error(`Error creating aspect: ${(error as Error).message}`);
    return null;
  }
};

/**
 * Update an existing custom aspect. Admin only.
 */
export const updateAspect = async (
  id: string,
  aspect: UpdateAspectRequest
): Promise<CustomAspect | null> => {
  const { logout, token } = useSession.getState();

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/aspects/${id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(aspect),
      }
    );

    if (response.status === 401) {
      logout();
      toast.error('Unauthorized');
      return null;
    }

    if (response.status === 403) {
      toast.error('Only administrators can update custom aspects');
      return null;
    }

    if (!response.ok) {
      const errorText = await response.text();
      toast.error(errorText || `Error updating aspect - Status: ${response.status}`);
      return null;
    }

    toast.success('Aspect updated successfully');
    return await response.json();
  } catch (error) {
    toast.error(`Error updating aspect: ${(error as Error).message}`);
    return null;
  }
};

/**
 * Delete a custom aspect. Admin only.
 * Will fail if any nodes are using this aspect.
 */
export const deleteAspect = async (id: string): Promise<boolean> => {
  const { logout, token } = useSession.getState();

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/aspects/${id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 401) {
      logout();
      toast.error('Unauthorized');
      return false;
    }

    if (response.status === 403) {
      toast.error('Only administrators can delete custom aspects');
      return false;
    }

    if (!response.ok) {
      const errorText = await response.text();
      toast.error(errorText || `Error deleting aspect - Status: ${response.status}`);
      return false;
    }

    toast.success('Aspect deleted successfully');
    return true;
  } catch (error) {
    toast.error(`Error deleting aspect: ${(error as Error).message}`);
    return false;
  }
};
