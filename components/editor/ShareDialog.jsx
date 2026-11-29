import { Loader2, Mail, Trash2, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProjectMembers, removeProjectMember, shareProject } from "@/lib/server-fns";

export default function ShareDialog({ projectId, open }) {
  const [email, setEmail] = useState("");
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const loadMembers = useServerFn(getProjectMembers);
  const share = useServerFn(shareProject);
  const remove = useServerFn(removeProjectMember);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    loadMembers({ data: { project_id: projectId } })
      .then((rows) => setMembers(rows))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  }, [open, projectId, loadMembers]);

  async function invite(event) {
    event.preventDefault();
    if (!email.includes("@")) return;
    setBusy(true);
    try {
      await share({ data: { project_id: projectId, email: email.trim() } });
      const rows = await loadMembers({ data: { project_id: projectId } });
      setMembers(rows);
      setEmail("");
      toast.success("Projeto partilhado. O colega recebeu uma notificação.");
    } catch (error) {
      toast.error(error.message || "Não foi possível partilhar.");
    } finally {
      setBusy(false);
    }
  }

  async function revoke(memberId) {
    try {
      await remove({ data: { project_id: projectId, member_id: memberId } });
      setMembers((previous) => previous.filter((member) => member.id !== memberId));
      toast.success("Acesso removido.");
    } catch (error) {
      toast.error(error.message || "Não foi possível remover o acesso.");
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={invite} className="space-y-2">
        <label htmlFor="share-email" className="text-xs font-medium text-muted-foreground">
          Partilhar com um colega AVERO
        </label>
        <div className="flex gap-2">
          <Input
            id="share-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="colega@empresa.ao"
            className="h-11"
          />
          <Button type="submit" disabled={busy} className="h-11 shrink-0">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          </Button>
        </div>
        <p className="text-[0.7rem] text-muted-foreground">
          O colega pode abrir e comentar o projeto. Só o autor pode editar e partilhar.
        </p>
      </form>

      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">Com acesso</p>
        {loading ? (
          <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> A carregar…
          </div>
        ) : members.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
            <Mail className="mb-1 h-4 w-4" />
            Ainda não partilhou este projeto.
          </div>
        ) : (
          <ul className="space-y-2">
            {members.map((member) => (
              <li key={member.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm text-white">{member.name}</p>
                  <p className="truncate text-[0.7rem] text-muted-foreground">{member.email}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => revoke(member.id)} aria-label="Remover acesso">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}