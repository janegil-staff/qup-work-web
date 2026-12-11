// src/app/app/settings/layout.jsx
import { office } from "@/lib/office";
import { PageHeader } from "@/components/office";
import { SettingsTabs } from "./SettingsTabs";

export default async function SettingsLayout({ children }) {
  const { o } = await office();
  const S = o.settings;
  return (
    <>
      <PageHeader title={S.title} />
      <SettingsTabs
        label={S.title}
        tabs={[
          ["/app/settings", S.company],
          ["/app/settings/invoicing", S.invoicing],
          ["/app/settings/payments", S.payments],
          ["/app/settings/billing", S.billing],
          ["/app/settings/profile", S.profile],
        ]}
      />
      {children}
    </>
  );
}
