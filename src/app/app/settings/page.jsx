// src/app/app/settings/page.jsx — the company's details, as they stand on quotes and invoices
import { office } from "@/lib/office";
import { formatOrgNumber } from "@/lib/format";
import { updateCompany } from "../money-actions";
import { SettingsForm } from "@/components/SettingsForm";
import { Card } from "@/components/office";

export default async function CompanySettings() {
  const { user, company: c, o } = await office();
  const S = o.settings;
  return (
    <Card>
      <SettingsForm
        action={updateCompany}
        submit={o.common.save}
        savedText={S.saved}
        locked={user.role !== "owner"}
        lockedText={S.ownerOnly}
        fields={[
          { name: "name", label: S.name, required: true, maxLength: 120, defaultValue: c.name },
          { name: "orgNumber", label: S.orgNumber, inputMode: "numeric", defaultValue: formatOrgNumber(c.orgNumber ?? "") },
          { row: [
            { name: "email", label: S.email, type: "email", hint: S.emailHint, defaultValue: c.email },
            { name: "phone", label: S.phone, type: "tel", maxLength: 30, defaultValue: c.phone },
          ] },
          { name: "street", label: S.street, maxLength: 120, defaultValue: c.address?.street },
          { row: [
            { name: "postalCode", label: S.postalCode, maxLength: 12, defaultValue: c.address?.postalCode },
            { name: "city", label: S.city, maxLength: 80, defaultValue: c.address?.city },
          ], cols: "grid-cols-[8rem_1fr]" },
        ]}
      />
    </Card>
  );
}
