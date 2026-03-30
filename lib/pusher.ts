import Pusher from "pusher";
import PusherClient from "pusher-js";
import { env } from "@/lib/env";

export const pusherServer = new Pusher({
  appId: env.PUSHER_APP_ID,
  key: env.NEXT_PUBLIC_PUSHER_KEY,
  secret: env.PUSHER_SECRET,
  cluster: env.PUSHER_CLUSTER,
  useTLS: true
});

export const pusherClient = new PusherClient(env.NEXT_PUBLIC_PUSHER_KEY, {
  cluster: env.PUSHER_CLUSTER,
  authEndpoint: "/api/pusher/auth"
});
