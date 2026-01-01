import { useEffect, useRef } from "react";

export default function usePropChangeObserver<T>(
  prop: T,
  onChange: (prev: T | undefined, current: T) => void,
) {
  const previousValueRef = useRef<T | undefined>(undefined);

  useEffect(() => {
    if (previousValueRef.current !== undefined) {
      onChange(previousValueRef.current, prop);
    }
    previousValueRef.current = prop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prop, onChange]);
}
