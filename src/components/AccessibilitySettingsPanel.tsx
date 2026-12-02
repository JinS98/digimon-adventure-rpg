import { useEffect } from 'react';
import { useSettings } from '../state/settings';

export function AccessibilitySettingsPanel() {
  const accessibility = useSettings((state) => state.accessibility);
  const setAccessibility = useSettings((state) => state.setAccessibility);
  useEffect(() => {
    document.documentElement.classList.toggle('large-text', accessibility.largeText);
    document.documentElement.classList.toggle('high-contrast', accessibility.highContrast);
    return () => {
      document.documentElement.classList.remove('large-text', 'high-contrast');
    };
  }, [accessibility]);
  return <fieldset className="accessibility-settings"><legend>접근성</legend>
    <label><input type="checkbox" checked={accessibility.largeText}
      onChange={(event) => setAccessibility({ ...accessibility, largeText: event.currentTarget.checked })} /> 큰 글자</label>
    <label><input type="checkbox" checked={accessibility.highContrast}
      onChange={(event) => setAccessibility({ ...accessibility, highContrast: event.currentTarget.checked })} /> 높은 대비</label>
  </fieldset>;
}
