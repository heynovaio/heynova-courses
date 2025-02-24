import React from 'react';

interface SimpleLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  global: any;
  locales: any;
}

const SimpleLayout: React.FC<SimpleLayoutProps> = ({ children, sidebar, global, locales }) => {
  return (
    <div className="simple-layout">
      <header>
        bread/crumbs/lesson
      </header>
      <div>
        <aside className="sidebar">
          {sidebar}
        </aside>
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default SimpleLayout;