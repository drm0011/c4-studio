'use strict';

window.C4_SAMPLES = {
  'xclone-c2': {
    name: 'X-Clone — C2 containers (NFR-annotated)',
    data: {
      nodes: [
        { id: 'n1', type: 'person', label: 'User', desc: 'Posts tweets, follows people, reads their timeline', x: 60, y: 330 },
        { id: 'n2', type: 'person', label: 'Developer', desc: 'Me — ships vertical slices through CI', x: 60, y: 620 },
        { id: 'n3', type: 'container', label: 'Frontend SPA', desc: 'React + Vite + TypeScript', x: 280, y: 300 },
        { id: 'n4', type: 'container', label: 'Identity API', desc: 'accounts, JWT (SEC-1), UserDeleted (SEC-2)', x: 560, y: 80 },
        { id: 'n5', type: 'container', label: 'Post API', desc: 'posts + transactional outbox (PERF-1, TRACE-1)', x: 560, y: 260 },
        { id: 'n6', type: 'container', label: 'Follow API', desc: 'social graph, idempotent (DATA-1)', x: 560, y: 440 },
        { id: 'n7', type: 'container', label: 'Timeline API', desc: 'materialized feeds via fan-out (PERF-2/3)', x: 560, y: 620 },
        { id: 'n8', type: 'container', label: 'RabbitMQ', desc: 'topic exchange xclone.events (DATA-1, AVAIL-1)', x: 880, y: 240 },
        { id: 'n9', type: 'container', label: 'PostgreSQL', desc: 'one database per service — ACID, outbox (TRACE-1, SEC-2)', x: 880, y: 500 },
        { id: 'n10', type: 'system', label: 'GitHub Actions', desc: 'per-service pipelines, scanning gates, deploy-smoke', x: 280, y: 620 },
        { id: 'n11', type: 'system', label: 'GHCR', desc: 'container registry for scanned images', x: 880, y: 40 },
        { id: 'n12', type: 'system', label: 'k3s cluster', desc: 'pods, probes, self-healing (AVAIL-2)', x: 1200, y: 380 }
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'n3', label: 'browses feed, posts tweets (SEC-1 bearer JWT)' },
        { id: 'e2', from: 'n2', to: 'n10', label: 'pushes vertical slices' },
        { id: 'e3', from: 'n3', to: 'n4', label: 'register/login (SEC-1)' },
        { id: 'e4', from: 'n3', to: 'n5', label: 'post a tweet (PERF-1 p95 < 500ms)' },
        { id: 'e5', from: 'n3', to: 'n7', label: 'read feed (PERF-2 p95 < 300ms)' },
        { id: 'e18', from: 'n3', to: 'n6', label: 'follow/unfollow (SEC-1)' },
        { id: 'e6', from: 'n4', to: 'n9', label: 'users (SEC-2: purge <= 60s)' },
        { id: 'e7', from: 'n5', to: 'n9', label: 'post + outbox in ONE transaction (ACID, TRACE-1)' },
        { id: 'e8', from: 'n6', to: 'n9', label: 'social graph (DATA-1: idempotent upserts)' },
        { id: 'e9', from: 'n7', to: 'n9', label: 'materialized feeds (PERF-2: instant reads)' },
        { id: 'e10', from: 'n5', to: 'n8', label: 'PostCreated via outbox relay (DATA-1: no lost events)' },
        { id: 'e11', from: 'n6', to: 'n8', label: 'FollowCreated / FollowDeleted' },
        { id: 'e12', from: 'n4', to: 'n8', label: 'UserDeleted carries owner state (SEC-2)' },
        { id: 'e13', from: 'n8', to: 'n7', label: 'fan-out on write (PERF-3 >= 100 posts/s, DATA-1 <= 2s)' },
        { id: 'e14', from: 'n10', to: 'n11', label: 'publishes Trivy-scanned images (SEC-3)' },
        { id: 'e15', from: 'n10', to: 'n3', label: 'deploy-smoke validates the stack (AVAIL-1)' },
        { id: 'e16', from: 'n11', to: 'n12', label: 'cluster pulls sha-tagged images' },
        { id: 'e17', from: 'n12', to: 'n5', label: 'runs the services with probes (AVAIL-2)' }
      ]
    }
  }
};
