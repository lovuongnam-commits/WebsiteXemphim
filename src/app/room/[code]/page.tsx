import RoomShell from '@/components/room/room-shell';

export default function RoomPage(props: unknown) {
  const { params } = props as { params: { code: string } };
  return <RoomShell roomCode={params.code} />;
}
