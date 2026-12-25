import { useEffect, useRef, useState } from 'react';

import { inputClass } from '../styles/classes';

const DELAY = 300;

type LiveSearchProps = {
  search: string;
  onSearch: (search: string) => void;
  label: string;
  placeholder: string;
};

export default function LiveSearch({
  search,
  onSearch,
  label,
  placeholder,
}: LiveSearchProps) {
  const [text, setText] = useState(search);
  const [sentSearch, setSentSearch] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);
  const timerRef = useRef<number | undefined>(undefined);
  const onSearchRef = useRef(onSearch);

  if (search !== lastSearch) {
    setLastSearch(search);

    if (search !== sentSearch) {
      setText(search);
      setSentSearch(search);
    }
  }

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function handleChange(newText: string) {
    const newSearch = newText.trim();
    setText(newText);
    window.clearTimeout(timerRef.current);

    timerRef.current = window.setTimeout(() => {
      setSentSearch(newSearch);
      onSearchRef.current(newSearch);
    }, DELAY);
  }

  return (
    <input
      type="search"
      aria-label={label}
      placeholder={placeholder}
      maxLength={100}
      autoComplete="off"
      value={text}
      onChange={(e) => handleChange(e.target.value)}
      className={inputClass}
    />
  );
}
