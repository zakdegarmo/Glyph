
import React from 'react';

export const HierarchyPanel: React.FC = () => {
    return (
        <aside className="w-[280px] flex-shrink-0 bg-bg-light p-4 flex flex-col border-r border-gray-700/50 shadow-lg overflow-y-auto">
            <header className="mb-4">
                <h2 className="text-lg font-semibold text-brand-secondary">Hierarchy</h2>
                <p className="text-xs text-base-300">Scene Objects</p>
            </header>
            <div className="flex-grow flex items-center justify-center">
                <p className="text-sm text-gray-500 italic">Scene graph coming soon...</p>
            </div>
        </aside>
    );
};
