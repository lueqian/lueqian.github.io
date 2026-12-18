import React from 'react';
import { Select } from 'antd';
import { DEPARTMENT_OPTIONS } from '../../mock-data';

interface DepartmentMultiSelectProps {
  value?: string[];
  onChange?: (val: string[]) => void;
  placeholder?: string;
}

/** 轻量扁平分组多选下拉（按 市局直属 / 区县分局 分组） */
export const DepartmentMultiSelect: React.FC<DepartmentMultiSelectProps> = ({
  value,
  onChange,
  placeholder = '请选择可见及协同处置部门（可多选）',
}) => {
  const cityDepts = DEPARTMENT_OPTIONS.filter((d) => d.group === '市局直属');
  const districtDepts = DEPARTMENT_OPTIONS.filter((d) => d.group === '区县分局');

  return (
    <Select
      mode="multiple"
      allowClear
      showSearch
      optionFilterProp="label"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      maxTagCount="responsive"
      style={{ width: '100%' }}
      options={[
        {
          label: '市局直属单位',
          options: cityDepts.map((d) => ({ label: d.label, value: d.value })),
        },
        {
          label: '区县公安分局',
          options: districtDepts.map((d) => ({ label: d.label, value: d.value })),
        },
      ]}
    />
  );
};
