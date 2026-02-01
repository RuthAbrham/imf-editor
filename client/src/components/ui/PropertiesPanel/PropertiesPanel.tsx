import React from 'react';
import { Node, Edge } from 'reactflow';
import CurrentElement from './CurrentElement';
import CurrentRelation from './CurrentRelation';
import CurrentMultipleElements from './CurrentMultipleElements';
import { MiniMapStyled } from '@/components/ui/styled';
import { MiniMapProvider, useMiniMapContext } from '../Navbar/ViewMenu/toggleMiniMap';
import { Info } from 'lucide-react';
import { useAspects } from '@/hooks/useAspects';

interface PropertiesPanelProps {
  collapsed: boolean;
  selectedElements: (Node | Edge)[];
}

function isEdgeElement(element: Node | Edge): element is Edge {
  return 'source' in element && 'target' in element;
}

const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ selectedElements, collapsed }) => {
  const { isMiniMapVisible } = useMiniMapContext();
  const { getAspectColors } = useAspects();
  const isMultiple = selectedElements.length > 1;
  const singleElement = selectedElements.length === 1 ? selectedElements[0] : null;

  // Get aspect color from the aspects store (supports both built-in and custom aspects)
  const getAspectColor = (node: any): string => {
    const aspectId = node.data?.aspect;
    if (!aspectId) return '#f2f2f5';
    const colors = getAspectColors(aspectId);
    return colors.colorLight;
  };

  return (
    <MiniMapProvider>
      <div
        className={
          `
          ${collapsed ? 'w-0 overflow-hidden' : 'w-full'}
          h-full bg-white dark:bg-navbar-dark
          border-l border-[#9facbc]
          flex flex-col
        `}
      >
        <div className="relative pb-2 pl-4 pt-2 mb-2 border-b border-[#9facbc]">
          <h1 className="text-lg font-semibold text-black dark:text-white">
            Properties
          </h1>
        </div>
        {!collapsed && (
          <>
            <div className="flex-1 overflow-auto">
              {selectedElements.length > 0 ? (
                isMultiple ? (
                  <CurrentMultipleElements selectedElements={selectedElements} />
                ) : singleElement && !isEdgeElement(singleElement) ? (
                  <CurrentElement currentElement={singleElement} />
                ) : singleElement && isEdgeElement(singleElement) ? (
                  <CurrentRelation currentRelation={singleElement} />
                ) : null
              ) : (
                <div className="flex items-center justify-center p-4">
                  <Info className="mr-2" />
                  <p className="text-black dark:text-white">
                    No element or relation selected
                  </p>
                </div>
              )}
            </div>
            {isMiniMapVisible && (
              <MiniMapStyled
                nodeColor={getAspectColor}
                pannable
                zoomable
                zoomStep={0.5}
                style={{
                  position: 'relative',
                  width: 224,
                  height: 120,
                  margin: 0,
                  borderTop: '1px solid #9facbc',
                }}
              />
            )}
          </>
        )}
      </div>
    </MiniMapProvider>
  );
};

export default PropertiesPanel;
