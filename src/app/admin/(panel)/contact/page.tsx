import { Suspense } from "react";
import ContactAdminForm from "@/components/admin/contact-form/ContactAdminForm";
import { getContact } from "@/lib/contact";

async function ContactEditor() {
  const contact = await getContact();
  return <ContactAdminForm initial={contact} />;
}

const AdminContactPage = () => (
  <div className="mx-auto max-w-4xl space-y-6 p-6 text-slate-100">
    <h1 className="text-2xl font-semibold">Contact Page</h1>
    <Suspense fallback={<p className="text-slate-400">Loading...</p>}>
      <ContactEditor />
    </Suspense>
  </div>
);

export default AdminContactPage;
