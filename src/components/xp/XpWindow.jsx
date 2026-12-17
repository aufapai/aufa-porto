import React, { useState } from 'react';

const XpWindow = ({
  title,
  subtitle = '',
  menuItems = ['File', 'Edit', 'View', 'Help'],
  statusLeft = '',
  statusRight = '',
  collapsible = true,
  defaultCollapsed = false,
  className = '',
  bodyClassName = '',
  children,
}) => {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  return (
    <div className={`xp-window overflow-hidden ${className}`}>
      {/* XP Luna Blue Titlebar */}
      <div className="xp-titlebar px-3 py-2 flex items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-3.5 h-3.5 rounded-sm bg-gradient-to-br from-[#9BE7FF] via-[#3498FF] to-[#1A4DB5] border border-white/80 shrink-0 shadow-inner"
            aria-hidden="true"
          />
          <span className="font-display font-bold text-xs sm:text-sm text-white truncate drop-shadow-sm">
            {title}
          </span>
          {subtitle && (
            <span className="hidden sm:inline font-mono text-[11px] text-white/80 truncate">
              ({subtitle})
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {collapsible && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? `Restore ${title}` : `Minimize ${title}`}
              title={collapsed ? 'Restore window' : 'Minimize window'}
              className="xp-btn-ctrl hover:brightness-110"
            >
              {collapsed ? '+' : '_'}
            </button>
          )}
          <span className="xp-btn-ctrl opacity-90" aria-hidden="true">
            []
          </span>
          {collapsible && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label={`Collapse ${title}`}
              title="Collapse window"
              className="xp-btn-ctrl xp-btn-close hover:brightness-110"
            >
              x
            </button>
          )}
        </div>
      </div>

      {/* Classic XP Menu Bar */}
      {!collapsed && menuItems && menuItems.length > 0 && (
        <div className="xp-menubar px-3 py-1 flex items-center gap-4 text-xs text-ink/80 select-none overflow-x-auto">
          {menuItems.map((item) => (
            <span key={item} className="whitespace-nowrap">
              {item}
            </span>
          ))}
        </div>
      )}

      {/* Readable Window Body */}
      {!collapsed && (
        <div className={`bg-surface text-ink ${bodyClassName}`}>
          {children}
        </div>
      )}

      {/* Optional Classic Status Bar */}
      {!collapsed && (statusLeft || statusRight) && (
        <div className="xp-menubar border-t border-line border-b-0 px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono text-muted">
          <span className="truncate">{statusLeft}</span>
          <span className="shrink-0">{statusRight}</span>
        </div>
      )}
    </div>
  );
};

export default XpWindow;
