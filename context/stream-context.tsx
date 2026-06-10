import { connectChatUser, disconnectAll, getStreamVideoClient } from '@/lib/stream-client';
import { StreamVideoClient } from '@stream-io/video-react-native-sdk';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { StreamChat } from 'stream-chat';
import { useAuth } from './auth-context';

interface StreamContextType {
  videoClient: StreamVideoClient | null;
  chatClient: StreamChat | null;
  isReady: boolean;
}

const StreamContext = createContext<StreamContextType>({
  videoClient: null,
  chatClient: null,
  isReady: false,
});

export function StreamProvider({ children }: { children: React.ReactNode }) {
  const { user, token, isAuthenticated } = useAuth();
  const [videoClient, setVideoClient] = useState<StreamVideoClient | null>(null);
  const [chatClient, setChatClient] = useState<StreamChat | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user && token) {
      const streamUser = {
        id: user.id,
        name: user.name,
        image: user.image,
        type: 'authenticated' as const,
      };

      // Video client
      const vc = getStreamVideoClient(streamUser, token);
      setVideoClient(vc);

      // Chat client
      connectChatUser(streamUser, token)
        .then((cc) => {
          setChatClient(cc);
          setIsReady(true);
        })
        .catch((err) => {
          console.warn('Chat connection error:', err);
          // Video still works without chat
          setIsReady(true);
        });
    } else {
      disconnectAll().catch(console.warn);
      setVideoClient(null);
      setChatClient(null);
      setIsReady(false);
    }
  }, [isAuthenticated, user, token]);

  return (
    <StreamContext.Provider value={{ videoClient, chatClient, isReady }}>
      {children}
    </StreamContext.Provider>
  );
}

export function useStream() {
  return useContext(StreamContext);
}
