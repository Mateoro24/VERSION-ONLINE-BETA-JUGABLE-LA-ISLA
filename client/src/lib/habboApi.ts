interface HabboUser {
  uniqueId: string;
  name: string;
  figureString: string;
  motto: string;
}

/**
 * Fetches user data from Habbo Origins API
 * @param username - The username to fetch data for
 * @returns Promise<HabboUser | null>
 */
export async function fetchHabboUser(username: string): Promise<HabboUser | null> {
  try {
    const response = await fetch(`https://origins.habbo.es/api/public/users?name=${username}`);
    if (!response.ok) {
      console.error(`Failed to fetch user ${username}: ${response.status}`);
      return null;
    }
    
    const data = await response.json();
    
    // Validate required fields
    if (!data.name || !data.figureString) {
      console.error('Invalid user data received from API:', data);
      return null;
    }
    
    return {
      uniqueId: data.uniqueId || data.name,
      name: data.name,
      figureString: data.figureString,
      motto: data.motto || ""
    };
  } catch (error) {
    console.error('Error fetching Habbo user:', error);
    return null;
  }
}

/**
 * Generates Habbo avatar image URL using figure string
 * @param figureString - The figure string from Habbo API
 * @param size - Avatar size (s=small, m=medium, l=large)
 * @param direction - Avatar direction (0-7)
 * @param headDirection - Head direction (0-7)
 * @param action - Avatar action (wlk, sit, etc.)
 * @param gesture - Avatar gesture (nrm, sml, etc.)
 * @returns Avatar image URL
 */
export function getHabboAvatarUrl(
  figureString: string,
  size: 's' | 'm' | 'l' = 's',
  direction: number = 3,
  headDirection: number = 3,
  action: string = 'none',
  gesture: string = 'nrm'
): string {
  const baseUrl = 'https://www.habbo.com/habbo-imaging/avatarimage';
  const params = new URLSearchParams({
    figure: figureString,
    direction: direction.toString(),
    head_direction: headDirection.toString(),
    size,
    action,
    gesture
  });
  
  return `${baseUrl}?${params.toString()}`;
}

/**
 * Gets the default fallback avatar URL when user data is not available
 * @returns Default avatar URL
 */
export function getDefaultAvatarUrl(): string {
  return getHabboAvatarUrl('hd-180-1001.ch-210-1189.lg-270-1189');
}

/**
 * Fetches multiple users and returns a map of usernames to user data
 * @param usernames - Array of usernames to fetch
 * @returns Promise<Map<string, HabboUser>>
 */
export async function fetchMultipleHabboUsers(usernames: string[]): Promise<Map<string, HabboUser>> {
  const userMap = new Map<string, HabboUser>();
  
  // Fetch all users in parallel
  const promises = usernames.map(async (username) => {
    const user = await fetchHabboUser(username);
    if (user) {
      userMap.set(username.toLowerCase(), user);
    }
    return { username, user };
  });
  
  await Promise.all(promises);
  return userMap;
}