// ============ Type Definitions ============

interface MatchResult {
  x: number;
  y: number;
  similarity: number;
}

interface MaterialMatchResult {
  nodeId: string;
  result: MatchResult;
  duration: number;
}

// ============ Main Logic ============

async function matchTemplate() {
  const selection = figma.currentPage.selection;

  // Check if at least two nodes are selected
  if (selection.length < 2) {
    figma.notify('Please select at least two nodes (the largest will be used as the template, others as materials)');
    figma.ui.postMessage({ type: 'match-error' });
    return;
  }

  // Validate all node types
  const validNodeTypes = [
    'RECTANGLE',
    'FRAME',
    'COMPONENT',
    'INSTANCE',
    'VECTOR',
  ];

  for (let i = 0; i < selection.length; i++) {
    const node = selection[i];
    if (validNodeTypes.indexOf(node.type) === -1) {
      figma.notify(
        `Node ${i + 1} is not a supported type (${node.type}), please select Rectangle, Frame, Component, or Instance nodes`
      );
      figma.ui.postMessage({ type: 'match-error' });
      return;
    }
  }

  // Determine which is the template (largest by area), others are materials
  let renderNode: SceneNode = selection[0];
  let maxArea = renderNode.width * renderNode.height;

  const materialNodes: SceneNode[] = [];

  for (let i = 1; i < selection.length; i++) {
    const node = selection[i];
    const area = node.width * node.height;

    if (area > maxArea) {
      // Current largest node becomes a material
      materialNodes.push(renderNode);
      renderNode = node;
      maxArea = area;
    } else {
      materialNodes.push(node);
    }
  }

  figma.notify(`Exporting image data... (1 template, ${materialNodes.length} materials)`);

  try {
    // Export template image
    const renderBytes = await (renderNode as any).exportAsync({
      format: 'PNG',
      constraint: { type: 'SCALE', value: 1 },
    });

    // Export all material images
    const materialImages = await Promise.all(
      materialNodes.map(async (node) => ({
        bytes: Array.from(
          await (node as any).exportAsync({
            format: 'PNG',
            constraint: { type: 'SCALE', value: 1 },
          })
        ),
        id: node.id,
        position: { x: node.x, y: node.y },
      }))
    );

    // Send image data to UI for processing
    figma.ui.postMessage({
      type: 'match-template',
      renderImage: Array.from(renderBytes),
      renderNodeId: renderNode.id,
      renderNodePosition: { x: renderNode.x, y: renderNode.y },
      materialImages: materialImages,
    });
  } catch (error) {
    console.error('Matching failed:', error);
    figma.notify(`Matching failed: ${error}`);
    // Notify UI to re-enable button
    figma.ui.postMessage({ type: 'match-error' });
  }
}

// ============ Plugin Entry ============

// Show UI (for image processing)
figma.showUI(__html__, { width: 400, height: 300 });

// Listen for messages from UI
figma.ui.onmessage = async (msg: any) => {
  if (msg.type === 'start-match') {
    matchTemplate();
  } else if (msg.type === 'match-complete') {
    if (msg.success && msg.results) {
      const results: MaterialMatchResult[] = msg.results;
      const renderNode = await figma.getNodeByIdAsync(msg.renderNodeId) as SceneNode;

      const nodesToSelect: SceneNode[] = [];
      if (renderNode) {
        nodesToSelect.push(renderNode);
      }

      let successCount = 0;
      let totalDuration = 0;

      // Process matching results for each material
      for (const item of results) {
        const { nodeId, result, duration } = item;

        if (result.x >= 0 && result.y >= 0) {
          // Calculate target position
          const targetX = msg.renderNodePosition.x + result.x;
          const targetY = msg.renderNodePosition.y + result.y;

          // Find and move node
          const nodeToMove = await figma.getNodeByIdAsync(nodeId) as SceneNode;
          if (nodeToMove && 'x' in nodeToMove && 'y' in nodeToMove) {
            (nodeToMove as any).x = targetX;
            (nodeToMove as any).y = targetY;
            nodesToSelect.push(nodeToMove);
            successCount++;
          }
        }

        totalDuration += duration || 0;
      }

      // Select all nodes
      figma.currentPage.selection = nodesToSelect;

      figma.notify(
        `Matching complete! Success: ${successCount}/${results.length}, Average similarity: ${msg.averageSimilarity.toFixed(2)}%, Total time: ${totalDuration}ms`
      );
    } else {
      figma.notify(msg.error || 'No matching position found');
    }
  }
};
