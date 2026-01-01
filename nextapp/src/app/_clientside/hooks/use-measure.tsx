"use client";

import React, {
  type FC,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ReactDOM from "react-dom";

export interface Dimensions {
  width: number;
  height: number;
}

interface MeasurementRequest {
  id: number;
  render: () => React.ReactNode;
  containerWidth: number;
  resolve: (dimensions: Dimensions) => void;
}

/**
 * useMeasure returns:
 *
 * - measure: a function that takes a render callback and a container width,
 *            and returns a Promise that resolves to the measured dimensions.
 * - MeasurementContainer: a component that must be rendered somewhere in your app.
 *
 * Multiple concurrent measurement requests are supported.
 */
function useMeasure(): {
  measure: (
    render: () => React.ReactNode,
    containerWidth: number,
  ) => Promise<Dimensions>;
  MeasurementContainer: FC;
} {
  const [requests, setRequests] = useState<MeasurementRequest[]>([]);
  const idCounter = useRef(0);

  // Enqueue a new measurement request.
  const measure = useCallback(
    (
      render: () => React.ReactNode,
      containerWidth: number,
    ): Promise<Dimensions> => {
      return new Promise((resolve) => {
        const id = idCounter.current++;
        setRequests((prev) => [
          ...prev,
          { id, render, containerWidth, resolve },
        ]);
      });
    },
    [],
  );

  // Remove a measurement request from the state.
  const removeRequest = useCallback((id: number) => {
    setRequests((prev) => prev.filter((req) => req.id !== id));
  }, []);

  // This component renders the measurement request in a hidden container,
  // measures its dimensions, then calls the resolve callback.
  const MeasurementItem: FC<{ request: MeasurementRequest }> = ({
    request,
  }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const content = useMemo(() => request.render(), []);

    useLayoutEffect(() => {
      if (containerRef.current == null) {
        return;
      }
      // Wait for layout and painting to complete.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (containerRef.current == null) {
            return;
          }
          const rect = containerRef.current.getBoundingClientRect();
          request.resolve({ width: rect.width, height: rect.height });
          removeRequest(request.id);
        });
      });
    }, [request]);

    return (
      <div
        ref={containerRef}
        className="measurement-container"
        id={`measurement-container-${request.id}`}
        style={{
          position: "absolute",
          visibility: "hidden",
          width: `${request.containerWidth}px`,
          top: 0,
          left: 0,
        }}
      >
        {content}
      </div>
    );
  };

  const MeasurementContainer: FC = () => {
    const container = document.body;
    return ReactDOM.createPortal(
      <div>
        {requests.map((req) => (
          <MeasurementItem key={req.id} request={req} />
        ))}
      </div>,
      container,
    );
  };

  return { measure, MeasurementContainer };
}

export default useMeasure;
