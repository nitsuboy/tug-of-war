import { useEffect, useState } from 'react';
import { BootScreen, ConnectionBanner, ErrorToast } from '@kit/components/Status';
import { Lobby } from '@game/components/Lobby';
import { ResultScreen } from '@game/components/ResultScreen';
import { RoundOverlay } from '@game/components/RoundOverlay';
import { Table } from '@game/components/Table';
import { WaitingRoom } from '@game/components/WaitingRoom';
import { useGameI18n } from '@game/i18n';
import { tugOfWarModule } from '@game/index';
import { useTugOfWarGame } from '@game/useTugOfWarGame';

export default function App() {
  const { t } = useGameI18n();
  const { state, actions } = useTugOfWarGame();
  const [pendingPick, setPendingPick] = useState<number | null>(null);
  const room = state.room;

  useEffect(() => {
    if (!room || !room.you.picked || room.phase !== 'choosing') {
      setPendingPick(null);
    }
  }, [room, room?.roundNumber, room?.you.picked, room?.phase]);

  const handlePick = (handIndex: number) => {
    if (!room || room.you.picked || pendingPick !== null) {
      return;
    }

    setPendingPick(handIndex);
    void actions.pick(handIndex);
  };

  if (!state.booted) {
    return (
      <div className="app-shell">
        <div className="ambient" aria-hidden="true" />
        <BootScreen
          title={tugOfWarModule.title}
          status={state.status}
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="ambient" aria-hidden="true" />

      {room ? (
        room.phase === 'waiting' ? (
          <WaitingRoom room={room} onLeave={() => void actions.leave()} />
        ) : room.phase === 'over' && !state.round ? (
          <ResultScreen
            room={room}
            over={state.over}
            onRematch={() => void actions.rematch()}
            onLeave={() => void actions.leave()}
          />
        ) : (
          <Table
            room={room}
            pendingPick={pendingPick}
            overlayVisible={state.round !== null}
            vsBot={state.vsBot}
            onPick={handlePick}
            onLeave={() => void actions.leave()}
          />
        )
      ) : (
        <Lobby
          queued={state.queued}
          disabled={state.status !== 'online'}
          account={state.account}
          leaderboard={state.leaderboard}
          onLogin={actions.login}
          onRegister={actions.register}
          onLogout={actions.logout}
          onCreate={() => void actions.createRoom()}
          onQuickMatch={() => void actions.quickMatch()}
          onPlayBot={() => void actions.playBot()}
          onCancelQueue={() => void actions.cancelQueue()}
          onJoin={(code) => void actions.joinRoom(code)}
        />
      )}

      {state.round && room && room.phase !== 'waiting' && <RoundOverlay round={state.round} />}

      {state.status !== 'online' && (
        <ConnectionBanner status={state.status} retrying={!room} />
      )}

      {state.error && <ErrorToast message={t(state.error)} onDismiss={actions.dismissError} />}
    </div>
  );
}
