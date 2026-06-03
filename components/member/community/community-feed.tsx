import { MessageCircle, Share2, ThumbsUp } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function CommunityFeed(props: {
  activePostId?: string;
  items: Array<{
    authorLabel: string;
    body: string;
    id: string;
    lastActivityAt?: string;
    latestReplies: Array<{
      authorLabel: string;
      body: string;
      id: string;
      visibilityStatus: string;
    }>;
    replyCount: number;
    title: string;
    topics: Array<{
      id: string;
      name: string;
      slug: string;
    }>;
  }>;
}) {
  return (
    <div className="feed-list community-feed-list">
      {props.items.length ? (
        props.items.map((item) => (
          <div className="community-feed-anchor" id={`discussion-${item.id}`} key={item.id}>
            <Card variant={props.activePostId === item.id ? "bordered" : "default"}>
              <div className="section-stack" style={{ gap: "0.9rem" }}>
                <div className="feed-item__header">
                  <Avatar fallback={item.authorLabel} size="md" status="online" />
                  <div className="feed-item__meta">
                    <strong>{item.authorLabel}</strong>
                    <span className="muted">
                      {item.lastActivityAt
                        ? `Derniere activite ${new Date(item.lastActivityAt).toLocaleString("fr-FR")}`
                        : "Discussion recente"}
                    </span>
                  </div>
                </div>

                <div className="community-feed__topics">
                  {item.topics.map((topic) => (
                    <Badge key={topic.id} variant="level">
                      {topic.name}
                    </Badge>
                  ))}
                </div>

                <div>
                  <strong>{item.title}</strong>
                  <p className="muted">{item.body}</p>
                </div>

                <div className="feed-list">
                  {item.latestReplies.slice(-2).map((reply) => (
                    <div key={reply.id} className="quote-card">
                      <strong>{reply.authorLabel}</strong>
                      <p className="muted">{reply.body}</p>
                    </div>
                  ))}
                </div>

                <div className="community-feed__actions">
                  <span>
                    <ThumbsUp size={16} />
                    Utile
                  </span>
                  <span>
                    <MessageCircle size={16} />
                    {item.replyCount} reponse(s)
                  </span>
                  <span>
                    <Share2 size={16} />
                    Partager
                  </span>
                  <Button href={`/communaute?post=${item.id}#discussion-${item.id}`} size="sm" variant="ghost">
                    Voir et repondre
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        ))
      ) : (
        <Card>
          <p className="muted">Aucune discussion visible pour ce filtre.</p>
        </Card>
      )}
    </div>
  );
}
