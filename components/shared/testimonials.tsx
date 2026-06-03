import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";

const testimonials = [
  {
    author: "Awa, consultante",
    fallback: "AK",
    quote: "La plateforme donne l'impression d'un programme déjà mature. Tout est plus clair, plus rassurant, plus désirable."
  },
  {
    author: "Mariam, formatrice",
    fallback: "MB",
    quote: "Le design m'a aidée à mieux comprendre l'offre et à me projeter dans le parcours premium."
  }
];

export function Testimonials() {
  return (
    <div className="panel-grid">
      {testimonials.map((item) => (
        <Card key={item.author} variant="glass">
          <div className="feed-item__header">
            <Avatar fallback={item.fallback} size="md" status="online" />
            <div className="feed-item__meta">
              <strong>{item.author}</strong>
              <span className="muted">Membre Cercle1000</span>
            </div>
          </div>
          <p className="muted">{item.quote}</p>
        </Card>
      ))}
    </div>
  );
}
