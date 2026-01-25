export type ABreadcrumbItem = {
  path: string;
  title: string;
  link?: string;
};
export type ABreadcrumbProps = {
  items?: ABreadcrumbItem[];
};
