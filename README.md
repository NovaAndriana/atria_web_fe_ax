# Atria E-commerce App

## Tech Stack

- Framework: Next.js 15 (App Router)
- Package Manager: npm
- Runtime: Node.js (v20.x recommended)
- Data Fetching: Server component & TanStack Query (React Query) v5 for server-state management
- UI Components: shadcn/ui (custozable, accessible components with Tailwind CSS)
- Styling: Tailwind CSS v4
- TypeScript
- ESLint & Prettier: For code linting and formatting
- Authentication: NextAuth.js
- Deployment: Docker (Docker Compose for scaling later)

# Installation

1. **Prerequisites**:

   - Node.js v20.x or higher
   - npm v10.x or higher
   - Git

2. **Clone the Repository**:

   ```bash
   git clone <repository-url>
   cd atria-app
   ```

3. **Install Dependencies**:

   ```bash
   npm install
   ```

4. **Set Up Environment Variables**:

   - Create a .env file in the root directory.

5. **Run the Development Server**:

   ```bash
   npm run dev
   ```

   - Open http://localhost:3000 in your browser.

## RULES

1. All critical pages such as user profile, settings, checkout, etc. Must be server rendered and guarded by a server actions to use Role Based Authorization or any other important check to prevent malicious attack

2. All pages should be static by default no `"use client"` at `layout.tsx` and `page.tsx` level.

3. `"use client"` should be at leaf component or most minimum interaction to prevent execessive JavaScript bundle

4. Don't use closure in server actions always pass the data through the function param

   Example:

   ```ts
   // Don't do this

   function ClientComponent() {
     const someVariable = "client-stuff";

     function serverAction() {
       "use server";

       login(someVariable);
     }
   }

   // but do this

   function ClientComponent() {
     const someVariable = "client-stuff";

     function serverAction(paramVariable) {
       "use server";

       login(paramVariable);
     }

     // login(someVarible)
   }
   ```

   Or better just put all server actions in a file with `'use server'` directive

5. If you need some client side library that bundle heavy try to use lazy load with next.js built in `dynamic()`

6. Don't forget to use CamelCase for component name

7. Define all page related components in `src/components/pages` avoid using colocation or put the components in the same page folder to prevent code poisoning and cluttered structure
8. Rendering method should be prioritized by this order `static -> server -> client`
9. Use next.js `<Image />` component for all image
10. Always use `await Promise.all([])` if you want to fetch in pararell, unless the data is dependent to each other

## Scaling

- Use PM2 process manager to scale, checkout `ecosystem.config.js` for configuring PM2 settings
- Pay attention for accidental global shared server state, because on multi instances environment the state could be shared which could lead to data leaks
- Put any client side library initiation inside a component using stable reference like this:

  ```ts
  const [someClientLibrary] = useState(() => new Library());
  ```

  all this to avoid accidental server side bundling

### Authors

- MinusOne Dev Team
