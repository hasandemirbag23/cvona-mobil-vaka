import { ConnectionError } from '@/api/errors';

import { StatusView } from './StatusView';

type Props = { error: Error; onRetry: () => void };

export function ErrorView({ error, onRetry }: Props) {
  const action = { label: 'Tekrar dene', onPress: onRetry };

  if (error instanceof ConnectionError) {
    return (
      <StatusView
        icon="wifi-off"
        title="Bağlantı kurulamadı"
        message="İnternet bağlantını kontrol edip tekrar dene. Favorilerin bağlantı yokken de açılır."
        action={action}
      />
    );
  }
  return (
    <StatusView
      icon="error-outline"
      title="Bir sorun oluştu"
      message="Sunucu şu anda cevap veremiyor. Birazdan tekrar dene."
      action={action}
    />
  );
}
