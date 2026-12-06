/** Server-side validation message under a field (Keycloak's messagesPerField). */
export function FieldError({ id, message }: { id: string; message: string }) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} className="text-sm text-destructive" aria-live="polite">
      {message}
    </p>
  );
}
