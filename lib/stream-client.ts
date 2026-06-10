import { StreamVideoClient } from '@stream-io/video-react-native-sdk';
import { StreamChat } from 'stream-chat';

export const STREAM_API_KEY = 'b46876z9gxvj';
export const STREAM_API_SECRET = '5v73v536ghfazh7f4ah5k7jq87me9hezxskfeg6cq6g2rvkedaza8469nar9295r';

export type StreamUser = {
  id: string;
  name?: string;
  image?: string;
  type?: 'authenticated';
};

let videoClient: StreamVideoClient | null = null;
let chatClient: StreamChat | null = null;

export function getStreamVideoClient(user: StreamUser, token: string): StreamVideoClient {
  if (!videoClient) {
    videoClient = StreamVideoClient.getOrCreateInstance({
      apiKey: STREAM_API_KEY,
      user: { ...user, type: 'authenticated' },
      token,
    });
  }
  return videoClient;
}

export function getStreamChatClient(): StreamChat {
  if (!chatClient) {
    chatClient = StreamChat.getInstance(STREAM_API_KEY);
  }
  return chatClient;
}

export async function connectChatUser(user: StreamUser, token: string) {
  const client = getStreamChatClient();
  await client.connectUser(
    {
      id: user.id,
      name: user.name,
      image: user.image,
    },
    token
  );
  return client;
}

export async function disconnectAll() {
  if (chatClient) {
    await chatClient.disconnectUser();
    chatClient = null;
  }
  if (videoClient) {
    await videoClient.disconnectUser();
    videoClient = null;
  }
}
