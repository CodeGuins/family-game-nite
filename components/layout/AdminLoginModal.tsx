"use client";

import { useState } from "react";
import { useAdmin } from "@/lib/admin/AdminContext";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { INPUT } from "@/lib/theme";

export function AdminLoginModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { login } = useAdmin();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const ok = await login(username, password);
    setSubmitting(false);
    if (ok) {
      setUsername("");
      setPassword("");
      onClose();
    } else {
      setError("Incorrect username or password.");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Admin Login">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={`${INPUT} text-sm`}
          autoComplete="username"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`${INPUT} text-sm`}
          autoComplete="current-password"
        />
        {error && <p className="text-sm text-rose-400">{error}</p>}
        <Button type="submit" disabled={submitting}>
          {submitting ? "Checking…" : "Log in"}
        </Button>
      </form>
    </Modal>
  );
}
