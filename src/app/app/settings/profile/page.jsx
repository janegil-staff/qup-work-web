// src/app/app/settings/profile/page.jsx — your own name, phone and language
import { office } from "@/lib/office";
import { updateProfile } from "../../money-actions";
import { SettingsForm } from "@/components/SettingsForm";
import { Card } from "@/components/office";

export default async function Profile() {
  const { user, o } = await office();
  const S = o.settings;
  return (
    <Card>
      <p className="mb-4 text-sm text-slate-500">{user.email}</p>
      <SettingsForm
        action={updateProfile}
        submit={o.common.save}
        savedText={S.saved}
        fields={[
          { name: "name", label: S.myName, required: true, maxLength: 120, defaultValue: user.name },
          { name: "phone", label: S.myPhone, type: "tel", maxLength: 30, defaultValue: user.phone },
          { name: "language", label: S.myLanguage, options: [["nb", "Norsk"], ["en", "English"]], defaultValue: user.language ?? "nb" },
        ]}
      />
    </Card>
  );
}
