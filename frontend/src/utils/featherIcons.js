// Utility to initialize Feather icons
export const initFeatherIcons = () => {
  if (typeof window !== 'undefined' && window.feather) {
    window.feather.replace();
  }
};

// Call after component mounts
export const useFeatherIcons = () => {
  if (typeof window !== 'undefined') {
    setTimeout(() => {
      if (window.feather) {
        window.feather.replace();
      }
    }, 100);
  }
};

