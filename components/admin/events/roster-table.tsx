import { buttonClasses } from "@/components/ui/button-styles";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getEventRegistrationLabel } from "@/lib/events/status";

export function RosterTable(props: {
  action: (formData: FormData) => Promise<void>;
  items: Array<{
    createdAt: string;
    id: string;
    name: string;
    status: string;
    waitlistPosition: number | null;
  }>;
}) {
  return (
    <Card>
      <h2>Roster et liste d&apos;attente</h2>
      <section className="table-card">
        <table>
          <thead>
            <tr>
              <th>Membre</th>
              <th>Statut</th>
              <th>Liste d&apos;attente</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {props.items.length ? (
              props.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{getEventRegistrationLabel(item.status as never)}</td>
                  <td>{item.waitlistPosition ?? "-"}</td>
                  <td>
                    <form action={props.action} className="form-stack">
                      <input name="registrationId" type="hidden" value={item.id} />
                      <Input
                        label="Statut"
                        name="status"
                        type="select"
                        defaultValue={item.status}
                        options={[
                          { label: "Confirmé", value: "confirmed" },
                          { label: "Liste d'attente", value: "waitlisted" },
                          { label: "Annulé", value: "cancelled" },
                          { label: "Présent", value: "attended" },
                          { label: "Absent", value: "missed" }
                        ]}
                      />
                      <Input label="Raison" name="reason" type="textarea" />
                      <button className={buttonClasses({ size: "sm", variant: "outline" })} type="submit">
                        Mettre à jour
                      </button>
                    </form>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4}>Aucune inscription à gérer.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </Card>
  );
}
