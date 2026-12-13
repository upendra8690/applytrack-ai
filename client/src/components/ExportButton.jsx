import { useState } from 'react';
import { useToast } from '../hooks/useToast.js';
import Button from './Button.jsx';

// Runs a download function from exportService and reports the result in a notification.
export default function ExportButton({ exporter, icon, children, ...rest }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    try {
      const name = await exporter();
      toast.success(`Downloaded ${name}.`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="secondary" icon={icon} busy={busy} onClick={handleClick} {...rest}>
      {children}
    </Button>
  );
}
