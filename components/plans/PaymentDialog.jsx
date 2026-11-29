import { Check, Loader2, Sparkles, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitPayment } from "@/lib/server-fns";
import { formatKz, METHOD_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

const METHODS = [
  { key: "multicaixa", setting: "pagamento_multicaixa" },
  { key: "unitel_money", setting: "pagamento_unitel_money" },
  { key: "paypay", setting: "pagamento_paypay" },
];

export default function PaymentDialog({ plan, onSubmitted }) {
  const [settings, setSettings] = useState({});
  const [method, setMethod] = useState("multicaixa");
  const [reference, setReference] = useState("");
  const [proofUri, setProofUri] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const fileRef = useRef(null);
  const submit = useServerFn(submitPayment);

  useEffect(() => {
    base44.entities.AppSetting.list()
      .then((rows) => {
        const map = {};
        (rows || []).forEach((row) => {
          map[row.key] = row.value;
        });
        setSettings(map);
      })
      .catch(() => setSettings({}));
  }, []);

  async function uploadProof(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setProofUri(file_uri);
      toast.success("Comprovativo anexado.");
    } catch {
      toast.error("Não foi possível anexar o comprovativo.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (reference.trim().length < 4) return;
    setBusy(true);
    try {
      await submit({
        data: { plan_slug: plan.slug, method, reference: reference.trim(), proof_uri: proofUri || undefined },
      });
      setDone(true);
      onSubmitted?.();
    } catch (error) {
      toast.error(error.message || "Não foi possível enviar o pedido.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="py-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/20">
          <Check className="h-6 w-6 text-accent" />
        </div>
        <p className="mt-3 font-heading text-lg font-bold text-white">Pedido recebido</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          A sua subscrição {plan.name} será ativada assim que a equipa AVERO confirmar o pagamento. Receberá uma notificação.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg border border-border bg-secondary/50 p-3">
        <p className="text-sm text-white">
          Plano {plan.name} — <span className="font-semibold">{formatKz(plan.price_kz)}</span> / mês
        </p>
        <p className="mt-1 text-[0.7rem] text-muted-foreground">{settings.pagamento_instrucoes}</p>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {METHODS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setMethod(item.key)}
            className={cn(
              "rounded-lg border px-2 py-2 text-[0.7rem] font-medium",
              method === item.key ? "border-primary bg-primary/15 text-white" : "border-border text-muted-foreground",
            )}
          >
            {METHOD_LABELS[item.key]}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-border bg-background/60 p-3 text-sm text-white">
        {settings[METHODS.find((item) => item.key === method)?.setting] || "Dados de pagamento a confirmar com o suporte."}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="referencia">Referência do pagamento</Label>
        <Input
          id="referencia"
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          placeholder="Ex.: 20261127-4821"
          maxLength={120}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label>Comprovativo (opcional)</Label>
        <input ref={fileRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={uploadProof} />
        <Button type="button" variant="outline" className="w-full gap-2" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {proofUri ? "Comprovativo anexado" : "Anexar comprovativo"}
        </Button>
      </div>

      <Button type="submit" className="h-11 w-full gap-2" disabled={busy || reference.trim().length < 4}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        Enviar pedido de subscrição
      </Button>
      <p className="text-center text-[0.68rem] text-muted-foreground">
        A subscrição só é ativada após confirmação do pagamento. Nunca é ativada por clicar num botão.
      </p>
    </form>
  );
}