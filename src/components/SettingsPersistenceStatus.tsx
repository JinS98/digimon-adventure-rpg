import { useSettings } from '../state/settings';
import type { SettingsStorageStatus } from '../storage/settingsStorage';

const statusMessages: Record<SettingsStorageStatus, string> = {
  defaults: '설정을 변경하면 이 브라우저에 자동 저장됩니다.',
  loaded: '저장된 설정을 불러왔습니다.',
  migrated: '이전 설정을 현재 형식으로 변환했습니다.',
  invalid: '저장된 설정을 읽을 수 없어 기본 설정을 사용합니다.',
  unavailable: '브라우저 저장소를 사용할 수 없어 설정이 유지되지 않습니다.',
  saved: '설정이 저장되었습니다.',
  'save-error': '설정을 저장하지 못했습니다. 현재 탭에서만 변경 사항을 사용할 수 있습니다.',
};

export function SettingsPersistenceStatus() {
  const status = useSettings((state) => state.storageStatus);
  const isError = status === 'invalid' || status === 'unavailable' || status === 'save-error';
  return <p role={isError ? 'alert' : 'status'}>{statusMessages[status]}</p>;
}
