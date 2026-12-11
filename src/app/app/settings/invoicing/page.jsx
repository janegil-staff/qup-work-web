// src/app/app/settings/invoicing/page.jsx — bank account, hourly rate, days to pay, VAT and KID
import { office } from "@/lib/office";
import { formatAccount } from "@/lib/format";
import { krInput } from "@/lib/money";
import { updateInvoicing } from "../../money-actions";
import { SettingsForm } from "@/components/SettingsForm";
import { Card } from "@/components/office";

export default async function InvoicingSettings() {
  const { user, company, o, lang } = await office();
  const S = o.settings;
  const s = company.invoiceSettings ?? {};
  return (
    <Card>
      <SettingsForm
        action={updateInvoicing}
        submit={o.common.save}
        savedText={S.saved}
        locked={user.role !== "owner"}
        lockedText={S.ownerOnly}
        fields={[
          { name: "bankAccount", label: S.bankAccount, inputMode: "numeric", hint: S.bankHint, defaultValue: formatAccount(s.bankAccount ?? "") },
          { row: [
            { name: "hourlyRate", label: S.hourlyRate, inputMode: "decimal", hint: S.hourlyHint, defaultValue: krInput(s.hourlyRate ?? 0, lang) },
            { name: "paymentTermsDays", label: S.paymentTerms, type: "number", min: 0, max: 120, defaultValue: s.paymentTermsDays ?? 14 },
          ] },
          { name: "vatRegistered", type: "checkbox", label: S.vatRegistered, defaultValue: s.vatRegistered !== false },
          { name: "useKid", type: "checkbox", label: S.useKid, hint: S.useKidHint, defaultValue: Boolean(s.useKid) },
        ]}
      />
    </Card>
  );
}
