import React from 'react';
import CategoryExplorerPage from '../components/xp/CategoryExplorerPage';

const Business = () => (
  <CategoryExplorerPage
    categorySlug="business"
    windowTitle="Portfolio Explorer - Projects & Systems"
    folderPath="C:\Aufa\Portfolio\Projects"
    badgeLabel="Projects & Systems"
    heading="Projects & Case Studies"
    description="Building sustainable operations, structured B2B workflows, CRM pipelines, AI automation, and web systems for SMEs and scaling teams."
    itemsPerPage={12}
  />
);

export default Business;
