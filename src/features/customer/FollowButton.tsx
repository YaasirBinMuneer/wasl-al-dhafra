import { Check, Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { useLocalized } from '@/i18n/hooks';
import type { PublicFarmRef } from '@/services/contracts/public';
import { useFollows, useToggleFollow } from './hooks';

interface FollowButtonProps {
  farm: Pick<PublicFarmRef, 'id' | 'name'>;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** Follow / Following toggle for signed-in customers. The follow itself, and its stamp, are made by the service. */
export function FollowButton({ farm, size = 'md', className }: FollowButtonProps) {
  const { t } = useTranslation('customer');
  const localize = useLocalized();
  const follows = useFollows();
  const toggle = useToggleFollow();
  const following = follows.data?.some((f) => f.farm.id === farm.id) ?? false;
  // While a change is in flight show the state the customer asked for.
  const shown = toggle.isPending ? toggle.variables.follow : following;
  const name = localize(farm.name);

  return (
    <Button
      size={size}
      variant={shown ? 'secondary' : 'primary'}
      className={className}
      aria-pressed={shown}
      aria-label={`${shown ? t('follow.following') : t('follow.follow')}: ${name}`}
      disabled={follows.isPending || toggle.isPending}
      onClick={() => toggle.mutate({ farmId: farm.id, follow: !following })}
    >
      {shown ? <Check size={16} aria-hidden="true" /> : <Heart size={16} aria-hidden="true" />}
      {shown ? t('follow.following') : t('follow.follow')}
    </Button>
  );
}
