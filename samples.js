'use strict';

window.C4_SAMPLES = {
  'xclone-c2': {
    name: 'X-Clone — microservices (NFR-annotated)',
    data: {
      nodes: [
        { id: 'n1', type: 'person', label: 'User', desc: 'Posts tweets, follows people, reads their timeline', x: 40, y: 300 },
        { id: 'n2', type: 'person', label: 'Developer', desc: 'Me — ships vertical slices through CI', x: 40, y: 700 },
        { id: 'n3', type: 'container', label: 'Frontend SPA', desc: 'React + Vite + TypeScript', x: 280, y: 300 },
        { id: 'n4', type: 'container', label: 'API Gateway', desc: 'YARP (planned) — routing + JWT', x: 560, y: 300 },
        { id: 'n5', type: 'container', label: 'Identity API', desc: 'accounts, JWT, UserDeleted', x: 840, y: 60 },
        { id: 'n6', type: 'container', label: 'Post API', desc: 'posts + transactional outbox', x: 840, y: 250 },
        { id: 'n7', type: 'container', label: 'Follow API', desc: 'social graph, idempotent', x: 840, y: 440 },
        { id: 'n8', type: 'container', label: 'Timeline API', desc: 'event consumer; materialized feeds via fan-out', x: 840, y: 630 },
        { id: 'n9', type: 'container', label: 'RabbitMQ', desc: 'topic exchange xclone.events', x: 1120, y: 240 },
        { id: 'n10', type: 'container', label: 'Identity DB', desc: 'PostgreSQL — users table', x: 1120, y: 60 },
        { id: 'n11', type: 'container', label: 'Posts DB', desc: 'PostgreSQL — posts + outbox, ONE transaction', x: 1400, y: 250 },
        { id: 'n12', type: 'container', label: 'Follows DB', desc: 'PostgreSQL — social graph (idempotent)', x: 1400, y: 440 },
        { id: 'n13', type: 'container', label: 'Timelines DB', desc: 'PostgreSQL — materialized feeds', x: 1400, y: 630 },
        { id: 'n14', type: 'system', label: 'GitHub Actions', desc: 'per-service pipelines, gates, deploy-smoke', x: 280, y: 700 },
        { id: 'n15', type: 'system', label: 'GHCR', desc: 'container registry for scanned images', x: 1400, y: 60 },
        { id: 'n16', type: 'system', label: 'k3s cluster', desc: 'pods, probes, self-healing', x: 1680, y: 440 }
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'n3', label: 'uses the web UI' },
        { id: 'e2', from: 'n2', to: 'n14', label: 'pushes vertical slices' },
        { id: 'e3', from: 'n3', to: 'n4', label: 'all API calls (JWT)' },
        { id: 'e4', from: 'n4', to: 'n5', label: 'register/login, accounts' },
        { id: 'e5', from: 'n4', to: 'n6', label: 'create/delete posts' },
        { id: 'e6', from: 'n4', to: 'n7', label: 'follow/unfollow' },
        { id: 'e7', from: 'n4', to: 'n8', label: 'feed reads' },
        { id: 'e8', from: 'n5', to: 'n10', label: 'reads/writes' },
        { id: 'e9', from: 'n6', to: 'n11', label: 'reads/writes' },
        { id: 'e10', from: 'n7', to: 'n12', label: 'reads/writes' },
        { id: 'e11', from: 'n8', to: 'n13', label: 'reads/writes' },
        { id: 'e12', from: 'n6', to: 'n9', label: 'PostCreated (outbox)' },
        { id: 'e13', from: 'n7', to: 'n9', label: 'FollowCreated / FollowDeleted' },
        { id: 'e14', from: 'n5', to: 'n9', label: 'UserDeleted' },
        { id: 'e15', from: 'n9', to: 'n8', label: 'fan-out of posts to feeds' },
        { id: 'e16', from: 'n14', to: 'n15', label: 'publishes scanned images' },
        { id: 'e17', from: 'n14', to: 'n3', label: 'deploy-smoke validation' },
        { id: 'e18', from: 'n15', to: 'n16', label: 'pulls sha-tagged images' },
        { id: 'e19', from: 'n16', to: 'n6', label: 'runs the services with probes' }
      ]
    }
  }
};
