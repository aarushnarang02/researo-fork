import React, { useState } from 'react';
import { Plus, X, Type, Hash, Calendar, List, FileText, ChevronDown } from 'lucide-react';

export interface CustomField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'textarea' | 'dropdown';
  value: string | string[];
  placement: 'global' | 'students' | 'professors' | 'industries';
  section: 'basic' | 'applicant-specific'; // Which form section to display in
  options?: string[]; // For dropdown type
}

interface CustomFieldsManagerProps {
  fields: CustomField[];
  onChange: (fields: CustomField[]) => void;
  availablePlacements: ('global' | 'students' | 'professors' | 'industries')[];
  section?: 'basic' | 'applicant-specific'; // Filter to show only fields for this section
  showSectionSelector?: boolean; // Whether to show section selector in add field form
}

const CustomFieldsManager: React.FC<CustomFieldsManagerProps> = ({
  fields,
  onChange,
  availablePlacements,
  section,
  showSectionSelector = false
}) => {
  const [showAddField, setShowAddField] = useState(false);
  const [newField, setNewField] = useState<Partial<CustomField>>({
    type: 'text',
    placement: availablePlacements[0] || 'global',
    section: section || 'basic',
    value: '',
    options: []
  });

  // Filter fields by section if section prop is provided
  const displayFields = section ? fields.filter(f => f.section === section) : fields;

  const fieldTypeIcons = {
    text: Type,
    number: Hash,
    date: Calendar,
    textarea: FileText,
    dropdown: List
  };

  const fieldTypeLabels = {
    text: 'Text',
    number: 'Number',
    date: 'Date',
    textarea: 'Long Text',
    dropdown: 'Dropdown'
  };

  const placementLabels = {
    global: 'Visible to All',
    students: 'Students Only',
    professors: 'Professors Only',
    industries: 'Industries Only'
  };

  const placementColors = {
    global: 'bg-blue-100 text-blue-700 border-blue-300',
    students: 'bg-amber-100 text-amber-700 border-amber-300',
    professors: 'bg-purple-100 text-purple-700 border-purple-300',
    industries: 'bg-green-100 text-green-700 border-green-300'
  };

  const sectionLabels = {
    basic: 'Basic Information',
    'applicant-specific': 'Applicant-Specific Requirements'
  };

  const handleAddField = () => {
    if (!newField.name || !newField.type) return;

    const field: CustomField = {
      id: Date.now().toString(),
      name: newField.name,
      type: newField.type as CustomField['type'],
      placement: newField.placement as CustomField['placement'],
      section: newField.section as CustomField['section'],
      value: newField.type === 'dropdown' ? [] : '',
      options: newField.type === 'dropdown' ? newField.options : undefined
    };

    onChange([...fields, field]);
    setNewField({
      type: 'text',
      placement: availablePlacements[0] || 'global',
      section: section || 'basic',
      value: '',
      options: []
    });
    setShowAddField(false);
  };

  const handleRemoveField = (id: string) => {
    onChange(fields.filter(f => f.id !== id));
  };

  const handleFieldValueChange = (id: string, value: string | string[]) => {
    onChange(fields.map(f => f.id === id ? { ...f, value } : f));
  };

  const sectionTitles = {
    basic: 'Additional Basic Information',
    'applicant-specific': 'Additional Requirements'
  };

  const sectionDescriptions = {
    basic: 'Add custom fields to the basic information section',
    'applicant-specific': 'Add custom fields for applicant-specific requirements'
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {section ? sectionTitles[section] : 'Custom Fields'}
          </h3>
          <p className="text-sm text-gray-600">
            {section ? sectionDescriptions[section] : 'Add additional fields specific to your project requirements'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddField(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-700 transition-colors font-medium"
        >
          <Plus className="h-4 w-4" />
          <span>Add Field</span>
        </button>
      </div>

      {/* Existing Fields */}
      {displayFields.length > 0 && (
        <div className="space-y-3">
          {displayFields.map((field) => {
            const Icon = fieldTypeIcons[field.type];
            return (
              <div
                key={field.id}
                className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Icon className="h-4 w-4 text-gray-500" />
                      <span className="font-medium text-gray-900">{field.name}</span>
                      <span className={`text-xs px-2 py-1 rounded-full border ${placementColors[field.placement]}`}>
                        {placementLabels[field.placement]}
                      </span>
                      <span className="text-xs text-gray-500">({fieldTypeLabels[field.type]})</span>
                    </div>

                    {/* Field Value Input */}
                    {field.type === 'textarea' ? (
                      <textarea
                        value={field.value as string}
                        onChange={(e) => handleFieldValueChange(field.id, e.target.value)}
                        placeholder={`Enter ${field.name.toLowerCase()}...`}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm"
                      />
                    ) : field.type === 'dropdown' ? (
                      <select
                        value={field.value as string}
                        onChange={(e) => handleFieldValueChange(field.id, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm"
                      >
                        <option value="">Select {field.name.toLowerCase()}...</option>
                        {field.options?.map((option, idx) => (
                          <option key={idx} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                        value={field.value as string}
                        onChange={(e) => handleFieldValueChange(field.id, e.target.value)}
                        placeholder={`Enter ${field.name.toLowerCase()}...`}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm"
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveField(field.id)}
                    className="ml-3 p-1 text-gray-400 hover:text-amber-600 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add New Field Form */}
      {showAddField && (
        <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-dashed border-gray-300 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-gray-900">Add New Field</h4>
            <button
              type="button"
              onClick={() => setShowAddField(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Field Name *</label>
              <input
                type="text"
                value={newField.name || ''}
                onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                placeholder="e.g., Expected Budget, Team Size"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Field Type *</label>
              <select
                value={newField.type}
                onChange={(e) => setNewField({ ...newField, type: e.target.value as CustomField['type'], options: e.target.value === 'dropdown' ? [] : undefined })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              >
                <option value="text">Text</option>
                <option value="number">Number</option>
                <option value="date">Date</option>
                <option value="textarea">Long Text</option>
                <option value="dropdown">Dropdown</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Visible To *</label>
              <select
                value={newField.placement}
                onChange={(e) => setNewField({ ...newField, placement: e.target.value as CustomField['placement'] })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              >
                {availablePlacements.map(placement => (
                  <option key={placement} value={placement}>{placementLabels[placement]}</option>
                ))}
              </select>
            </div>

            {showSectionSelector && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Display In Section *</label>
                <select
                  value={newField.section}
                  onChange={(e) => setNewField({ ...newField, section: e.target.value as CustomField['section'] })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                >
                  <option value="basic">{sectionLabels.basic}</option>
                  <option value="applicant-specific">{sectionLabels['applicant-specific']}</option>
                </select>
              </div>
            )}
          </div>

          {newField.type === 'dropdown' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Dropdown Options (comma-separated) *</label>
              <input
                type="text"
                value={newField.options?.join(', ') || ''}
                onChange={(e) => setNewField({ ...newField, options: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                placeholder="e.g., Option 1, Option 2, Option 3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setShowAddField(false)}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddField}
              disabled={!newField.name || !newField.type || (newField.type === 'dropdown' && (!newField.options || newField.options.length === 0))}
              className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Field
            </button>
          </div>
        </div>
      )}

      {displayFields.length === 0 && !showAddField && (
        <div className="text-center py-8 px-4 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <p className="text-gray-500 text-sm">No custom fields added yet. Click "Add Field" to create your first custom field.</p>
        </div>
      )}
    </div>
  );
};

// Component to display custom fields in read-only mode
export const CustomFieldsDisplay: React.FC<{
  fields: CustomField[];
  section?: 'basic' | 'applicant-specific';
  userRole?: 'student' | 'professor' | 'business';
}> = ({ fields, section, userRole }) => {
  // Filter by section if provided
  const displayFields = section ? fields.filter(f => f.section === section) : fields;

  // Filter by visibility
  const visibleFields = displayFields.filter(field => {
    if (field.placement === 'global') return true;
    if (userRole === 'student' && field.placement === 'students') return true;
    if (userRole === 'professor' && field.placement === 'professors') return true;
    if (userRole === 'business' && field.placement === 'industries') return true;
    return false;
  });

  if (visibleFields.length === 0) return null;

  const fieldTypeIcons = {
    text: Type,
    number: Hash,
    date: Calendar,
    textarea: FileText,
    dropdown: List
  };

  return (
    <div className="space-y-3">
      {visibleFields.map((field) => {
        const Icon = fieldTypeIcons[field.type];
        return (
          <div key={field.id} className="flex items-start space-x-3">
            <Icon className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700">{field.name}</p>
              <p className="text-sm text-gray-900 mt-1">
                {field.value || <span className="text-gray-400 italic">Not specified</span>}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CustomFieldsManager;
