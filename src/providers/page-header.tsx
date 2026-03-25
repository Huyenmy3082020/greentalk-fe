import React from "react";

type PageHeaderAction = React.ReactNode;

type PageHeaderContextType = {
  rightContent: PageHeaderAction;
  setRightContent: (node: PageHeaderAction) => void;
  clearRightContent: () => void;
  titleAppend: PageHeaderAction;
  setTitleAppend: (node: PageHeaderAction) => void;
  clearTitleAppend: () => void;
};

const PageHeaderContext = React.createContext<PageHeaderContextType | null>(null);

export const PageHeaderProvider = ({ children }: { children: React.ReactNode }) => {
  const [rightContent, setRightContent] = React.useState<React.ReactNode>(null);
  const [titleAppend, setTitleAppend] = React.useState<React.ReactNode>(null);

  const clearRightContent = React.useCallback(() => {
    setRightContent(null);
  }, []);

  const clearTitleAppend = React.useCallback(() => {
    setTitleAppend(null);
  }, []);

  return (
    <PageHeaderContext.Provider
      value={{
        rightContent,
        setRightContent,
        clearRightContent,
        titleAppend,
        setTitleAppend,
        clearTitleAppend,
      }}
    >
      {children}
    </PageHeaderContext.Provider>
  );
};

export const usePageHeader = () => {
  const ctx = React.useContext(PageHeaderContext);
  if (!ctx) throw new Error("usePageHeader must be used within provider");
  return ctx;
};
