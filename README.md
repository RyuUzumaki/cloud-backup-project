# 🛡️ CloudVault

**CloudVault** is a high-performance, secure personal cloud storage solution built with a focus on modern UI/UX and robust file management. It features a sophisticated dual-theme system, real-time activity tracking, and a seamless drag-and-drop workflow.

---

## ✨ Key Features

- **Secure Authentication**: Managed via Supabase Auth for enterprise-grade session security.
- **Intelligent File Management**:
  - Dynamic Folder creation and nested navigation.
  - Drag-and-drop files into folders for instant organization.
  - Support for multiple file types with extension-specific iconography.
- **Media Previews**: Native in-browser previewing for PDFs and Images.
- **Adaptive Theming**: A bespoke **Tailwind CSS v4** architecture using CSS Variables for buttery-smooth Light/Dark mode transitions.
- **Recycle Bin System**: Soft-delete functionality allowing for file recovery or permanent purging.
- **Real-time Activity Feed**: A security-focused log tracking every upload, move, and deletion.
- **Storage Quota Tracking**: Visual widget to monitor the 1GB free-tier storage limit.

---

## 🚀 Tech Stack

| Category          | Technology                                  |
| :---------------- | :------------------------------------------ |
| **Frontend**      | React 18, Vite                              |
| **Styling**       | **Tailwind CSS v4** (PostCSS/CSS Variables) |
| **Icons**         | Lucide React                                |
| **Backend/DB**    | Supabase (PostgreSQL + Storage Buckets)     |
| **Routing**       | React Router v6                             |
| **Notifications** | React Hot Toast                             |

---

## 🛠️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/your-username/cloud-vault.git
cd cloud-vault
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory and add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run Development Server

```bash
npm run dev
```

---

## 🏗️ Project Structure

```text
src/
├── components/
│   ├── auth/         # ProtectedRoute logic
│   └── dashboard/    # FileList, Quota, UploadZone, ActivityFeed
├── contexts/         # Auth, Storage, and Theme state management
├── pages/            # Login, Dashboard, Trash
└── index.css         # Tailwind v4 configuration & Theme variables
```

---

## 🎨 Theme Architecture

CloudVault uses a **Semantic Token** system for its UI. Instead of hardcoding colors, the components utilize functional classes defined in `index.css`:

- `--background`: Main app surface.
- `--card`: Component containers.
- `--primary`: Action accents (Gold/Yellow).
- `--muted`: Secondary text and subtle backgrounds.

This ensures that the entire UI can be re-skinned simply by modifying the CSS variables, without touching the React component logic.

---

## 📈 Future Roadmap

- [ ] Folder sharing via unique encrypted links.
- [ ] Multi-file upload batching.
- [ ] Mobile-native application using React Native.
- [ ] End-to-end client-side encryption (E2EE) for sensitive documents.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

**Developed with ❤️ for the Cloud Computing Semester Project.**

---

### Tips for your GitHub upload:

1.  **Add a Screenshot**: Replace the "Preview" section with an actual image of your Dashboard. GitHub users love seeing the UI before they read the code.
2.  **License File**: Don't forget to actually add a `LICENSE` file in your root folder (MIT is the standard for student projects).
3.  **About Section**: On the right side of your GitHub repo, add the tags: `react`, `tailwindcss-v4`, `supabase`, `cloud-storage`.

Ready to push the code, or do you need help setting up the Vercel deployment first?
