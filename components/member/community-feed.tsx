"use client";

import { Filter, PencilLine } from "lucide-react";
import { useState } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const posts = [
  {
    author: "Awa Konan",
    fallback: "AK",
    role: "Consultante",
    content: "Je viens d'appliquer le framework de prompts sur un atelier client. Le gain de temps est immédiat.",
    tag: "Retour d'expérience"
  },
  {
    author: "Mariam Bamba",
    fallback: "MB",
    role: "Formatrice",
    content: "Quels outils recommandez-vous pour animer un webinaire IA avec exercices pratiques en direct ?",
    tag: "Question"
  }
];

export function CommunityFeed() {
  const [filter, setFilter] = useState("Tout");

  return (
    <div className="section-stack">
      <div className="button-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div className="tab-list">
          {["Tout", "Questions", "Retours", "Opportunites"].map((item) => (
            <button
              key={item}
              className={filter === item ? "tab-button is-active" : "tab-button"}
              onClick={() => setFilter(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>
        <Button variant="outline">
          <Filter size={16} /> Filtrer
        </Button>
      </div>

      <Card variant="glass">
        <div className="button-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <strong>Publier dans la communauté</strong>
          <Badge variant="new">Actif</Badge>
        </div>
        <Input
          label="Votre message"
          name="post"
          placeholder="Partagez un retour, une question ou une opportunité à la communauté."
          type="textarea"
        />
        <Button variant="accent">
          <PencilLine size={16} /> Publier
        </Button>
      </Card>

      <div className="feed-list">
        {posts.map((post) => (
          <Card key={post.author}>
            <div className="feed-item">
              <div className="feed-item__header">
                <Avatar fallback={post.fallback} size="md" />
                <div className="feed-item__meta">
                  <strong>{post.author}</strong>
                  <span className="muted">{post.role}</span>
                </div>
                <Badge variant={post.tag === "Question" ? "warning" : "premium"}>{post.tag}</Badge>
              </div>
              <p className="muted">{post.content}</p>
              <div className="button-row">
                <Button variant="ghost" size="sm">
                  Repondre
                </Button>
                <Button variant="ghost" size="sm">
                  Enregistrer
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
