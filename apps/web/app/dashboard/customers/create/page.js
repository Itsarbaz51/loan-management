import { redirect } from "next/navigation";

export default function CreateCustomerPage() {
  redirect("/dashboard/customers");
}