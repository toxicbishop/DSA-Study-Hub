# DSA Study Hub

DSA Study Hub is an interactive companion to the BCS304 Data Structures lab. Step through an algorithm, inspect its state, and compare the implementation in C, C++, Python, or Java. The catalog contains 13 labs, with separate entries for Programs 5A and 5B.

[Open the study hub](https://dsa-study-hub.vercel.app) · [Try Tower of Hanoi](https://dsa-study-hub.vercel.app/program/program5b)

![DSA Study Hub home page](public/screenshots/Home.png)

## Using the hub

Choose a program from the index. Each lab has a visualizer, source code, a console simulator, and a quiz. For example, open **Program 5B**, choose three disks, and press **Next** to follow the seven moves from peg A to peg C. Use **Previous** to revisit a move or **Play** to run the sequence at your chosen speed.

Mark a lab complete to update your progress and unlock topics on the roadmap. The hub saves progress in your browser and syncs it for signed-in learners. The home page also links to five module-note PDFs. The **Explore** menu includes standalone tools for sorting, pathfinding, trees and graphs, knapsack, and system design.

| Program | Topic | What to trace |
| --- | --- | --- |
| 1 | Weekly activity calendar | Store and update a week of activities in an array of structures |
| 2 | String pattern matching | Compare characters and replace matching substrings |
| 3 | Stack operations | Push, pop, and test a palindrome |
| 4 | Infix to postfix | Apply operator precedence using a stack |
| 5A | Postfix evaluation | Push operands and apply operators |
| 5B | Tower of Hanoi | Move disks recursively between three pegs |
| 6 | Circular queue | Follow the front and rear indices as they wrap |
| 7 | Singly linked list | Insert, delete, and follow next pointers |
| 8 | Doubly linked list | Track previous and next links as nodes change |
| 9 | Polynomials | Represent terms in a circular list, add polynomials, and evaluate them |
| 10 | Binary search tree | Insert, search, and compare traversal orders |
| 11 | Graph traversal | Compare breadth-first and depth-first traversal |
| 12 | Hash table | Resolve collisions with linear probing |

[Program workspace screenshot](public/screenshots/Program.png) · [About page screenshot](public/screenshots/About-Me.png)

## Run the frontend locally

Use Node.js 24, the version used in CI, and pnpm 11.7.0, the version pinned in the root package manifest.

```sh
git clone https://github.com/toxicbishop/DSA-Study-Hub.git
cd DSA-Study-Hub
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The lab visualizers, code samples, quizzes, and local progress tracking run in the browser. For accounts and progress sync, start the backend as well.

## Run the backend locally

The Next.js frontend forwards API requests to an Express server. Docker Compose runs that server alongside MongoDB, Kafka, the notification worker, and the code executor. Keep the Next.js development server running separately.

1. Copy the root `.env.example` to `.env.local` and `server/.env.example` to `server/.env`.
2. In `.env.local`, set `API_URL=http://localhost:5001`. Set the same locally generated `API_KEY` in both files so the frontend proxy can authenticate with the API.
3. In `server/.env`, set `FRONTEND_URL` and `ALLOWED_ORIGINS` to `http://localhost:3000`. The example repeats these keys, so keep one definition of each. Replace the sample JWT, session, cookie, and admin credentials with your own values. Configure provider credentials for the sign-in methods you want to use.
4. From the repository root, run `docker compose up --build -d`. Check the [API health endpoint](http://localhost:5001/api/health) and restart `pnpm dev` so Next.js picks up the environment changes.

[System architecture diagram](public/diagrams/DSA-Study-Hub-System-architecture.png) · [EC2 deployment notes](docs/EC2-DEPLOYMENT-NOTES.md)

## Development and contributions

The frontend uses Next.js Pages Router, React, TypeScript, and Tailwind CSS. Routes live in `pages/`, lab implementations in `src/components/`, and program source listings and quizzes in `src/data/`. The API and its services live in `server/`.

| Check | Run from the repository root |
| --- | --- |
| Frontend lint | `pnpm run lint` |
| Type checking | `pnpm exec tsc --noEmit` |
| Frontend tests | `pnpm test` |
| Production build | `pnpm run build` |
| Backend tests | `cd server`, then `pnpm install --frozen-lockfile` and `pnpm test` using the server package’s pinned pnpm version |

To contribute a lab correction or visualization improvement, open a pull request against `master`. Include the program number and an input or sequence of steps reviewers can use to check the change. For vulnerability reports, see the [security policy](SECURITY.md).

Licensed under the [GNU General Public License](LICENSE).
