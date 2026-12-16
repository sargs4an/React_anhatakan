import React, { useState, useMemo, useEffect } from 'react';

const INITIAL_ITEMS = [
  {
    id: 1,
    title: 'Կորել է բնակարանի բանալիների կապոց',
    description: 'Կապույտ բրելոկով երկու բանալի՝ մուտքի և դռան։',
    type: 'lost',
    category: 'Բանալիներ',
    location: 'Կենտրոն',
    date: '2026-12-15',
    status: 'active',
  },
  {
    id: 2,
    title: 'Գտնվել են բանալիներ այգում',
    description: 'Գտել եմ նստարանի վրա՝ կապույտ պլաստմասսե կախազարդով։',
    type: 'found',
    category: 'Բանալիներ',
    location: 'Կենտրոն',
    date: '2026-12-16',
    status: 'active',
  },
  {
    id: 3,
    title: 'Կորել է սև դրամապանակ',
    description: 'Ներսում կային բանկային քարտեր և ID քարտ։',
    type: 'lost',
    category: 'Փաստաթղթեր',
    location: 'Արաբկիր',
    date: '2026-12-14',
    status: 'active',
  },
  {
    id: 4,
    title: 'Գտնվել է iPhone 15 հեռախոս',
    description: 'Թափանցիկ պատյանով, գտնվել է կանգառի մոտ։',
    type: 'found',
    category: 'Էլեկտրոնիկա',
    location: 'Մալաթիա-Սեբաստիա',
    date: '2026-12-16',
    status: 'active',
  },
];

const CATEGORIES = ['Բոլորը', 'Բանալիներ', 'Փաստաթղթեր', 'Էլեկտրոնիկա', 'Կենդանիներ', 'Այլ'];
const LOCATIONS = ['Բոլորը', 'Կենտրոն', 'Արաբկիր', 'Մալաթիա-Սեբաստիա', 'Աջափնյակ', 'Նոր Նորք'];

export default function App() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('lost_found_items_v1');
    return saved ? JSON.parse(saved) : INITIAL_ITEMS;
  });

  useEffect(() => {
    localStorage.setItem('lost_found_items_v1', JSON.stringify(items));
  }, [items]);

  const [selectedId, setSelectedId] = useState(1);
  const [activeTab, setActiveTab] = useState('list');
  const [isEditing, setIsEditing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('Բոլորը');
  const [filterLocation, setFilterLocation] = useState('Բոլորը');

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState('lost');
  const [newCategory, setNewCategory] = useState('Բանալիներ');
  const [newLocation, setNewLocation] = useState('Կենտրոն');
  const [newDate, setNewDate] = useState('2026-12-16');

  const [editForm, setEditForm] = useState(null);

  const getMatchesForItem = (targetItem) => {
    if (!targetItem || targetItem.status !== 'active') return [];

    return items.filter(
      (item) =>
        item.id !== targetItem.id &&
        item.status === 'active' &&
        item.type !== targetItem.type &&
        item.category === targetItem.category &&
        item.location === targetItem.location
    );
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesKeyword =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'Բոլորը' || item.category === filterCategory;
      const matchesLocation = filterLocation === 'Բոլորը' || item.location === filterLocation;

      return matchesKeyword && matchesCategory && matchesLocation;
    });
  }, [items, searchQuery, filterCategory, filterLocation]);

  const selectedItem = items.find((i) => i.id === selectedId) || items[0];
  const currentMatches = useMemo(() => getMatchesForItem(selectedItem), [items, selectedItem]);

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newItem = {
      id: Date.now(),
      title: newTitle,
      description: newDesc,
      type: newType,
      category: newCategory,
      location: newLocation,
      date: newDate,
      status: 'active',
    };

    setItems([newItem, ...items]);
    setSelectedId(newItem.id);
    setNewTitle('');
    setNewDesc('');
    setIsEditing(false);
    setActiveTab('details');
  };

  const toggleStatus = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'active' ? 'closed' : 'active' }
          : item
      )
    );
  };

  const startEditing = (item) => {
    setEditForm({ ...item });
    setIsEditing(true);
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!editForm || !editForm.title.trim()) return;
    setItems((prev) => prev.map((item) => (item.id === editForm.id ? editForm : item)));
    setIsEditing(false);
  };

  const resetDemoData = () => {
    setItems(INITIAL_ITEMS);
    setSelectedId(1);
    setIsEditing(false);
    localStorage.removeItem('lost_found_items_v1');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 font-sans text-gray-800">
      <div className="max-w-5xl mx-auto">
        <header className="bg-blue-700 text-white p-6 rounded-xl shadow-md mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">Կորած և գտնված իրերի հարթակ</h1>
            <p className="text-blue-100 text-sm mt-1">
              Գրանցեք իրերը և ավտոմատ գտեք հնարավոր համընկնումները
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setIsEditing(false);
                setActiveTab('list');
              }}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                activeTab === 'list' ? 'bg-white text-blue-700' : 'bg-blue-600 hover:bg-blue-500'
              }`}
            >
              Հայտարարություններ ({items.length})
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setActiveTab('add');
              }}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                activeTab === 'add' ? 'bg-white text-blue-700' : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              + Ավելացնել
            </button>
            <button
              onClick={resetDemoData}
              title="Վերականգնել նախնական տվյալները"
              className="px-3 py-2 rounded-lg text-xs bg-blue-800 hover:bg-blue-900 text-blue-100 transition"
            >
              Վերականգնել
            </button>
          </div>
        </header>

        {activeTab === 'list' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Որոնել հիմնաբառով..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="border rounded-lg px-3 py-2 bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    Կատեգորիա՝ {cat}
                  </option>
                ))}
              </select>
              <select
                value={filterLocation}
                onChange={(e) => setFilterLocation(e.target.value)}
                className="border rounded-lg px-3 py-2 bg-white"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    Տարածք՝ {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map((item) => {
                const matchCount = getMatchesForItem(item).length;
                return (
                  <div
                    key={item.id}
                    className={`bg-white p-5 rounded-xl shadow-sm border-l-4 transition hover:shadow-md ${
                      item.status === 'closed'
                        ? 'border-gray-400 opacity-70'
                        : item.type === 'lost'
                        ? 'border-red-500'
                        : 'border-green-500'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          item.type === 'lost'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {item.type === 'lost' ? 'ԿՈՐԱԾ' : 'ԳՏՆՎԱԾ'}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          item.status === 'active'
                            ? 'bg-blue-50 text-blue-700 font-medium'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {item.status === 'active' ? 'Ակտիվ' : 'Փակված'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold mb-1">{item.title}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item.description}</p>

                    <div className="text-xs text-gray-500 flex flex-wrap gap-3 mb-4">
                      <span>📁 {item.category}</span>
                      <span>📍 {item.location}</span>
                      <span>📅 {item.date}</span>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t">
                      <span className="text-sm font-semibold text-indigo-600">
                        Հնարավոր համընկնումներ՝ {matchCount}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => toggleStatus(item.id)}
                          className="text-xs px-3 py-1.5 rounded border hover:bg-gray-100"
                        >
                          {item.status === 'active' ? 'Փակել' : 'Վերաբացել'}
                        </button>
                        <button
                          onClick={() => {
                            setSelectedId(item.id);
                            setIsEditing(false);
                            setActiveTab('details');
                          }}
                          className="text-xs px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700"
                        >
                          Մանրամասներ →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'details' && selectedItem && (
          <div className="space-y-6">
            <button
              onClick={() => {
                setIsEditing(false);
                setActiveTab('list');
              }}
              className="text-blue-600 hover:underline font-medium"
            >
              ← Վերադառնալ ցանկին
            </button>

            <div className="bg-white p-6 rounded-xl shadow-sm">
              {!isEditing ? (
                <>
                  <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-bold px-3 py-1 rounded-full ${
                          selectedItem.type === 'lost'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {selectedItem.type === 'lost' ? 'ԿՈՐԱԾ' : 'ԳՏՆՎԱԾ'}
                      </span>
                      <span
                        className={`text-sm px-3 py-1 rounded-full ${
                          selectedItem.status === 'active'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        Կարգավիճակ՝ {selectedItem.status === 'active' ? 'Ակտիվ' : 'Փակված'}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditing(selectedItem)}
                        className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 hover:bg-gray-50"
                      >
                        Խմբագրել
                      </button>
                      <button
                        onClick={() => toggleStatus(selectedItem.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium text-white ${
                          selectedItem.status === 'active'
                            ? 'bg-gray-600 hover:bg-gray-700'
                            : 'bg-blue-600 hover:bg-blue-700'
                        }`}
                      >
                        {selectedItem.status === 'active'
                          ? 'Փակել հայտարարությունը'
                          : 'Դարձնել ակտիվ'}
                      </button>
                    </div>
                  </div>

                  <h2 className="text-2xl font-bold mb-2">{selectedItem.title}</h2>
                  <p className="text-gray-700 mb-6">{selectedItem.description}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg text-sm">
                    <div>
                      <span className="text-gray-500 block">Կատեգորիա</span>
                      <span className="font-semibold">{selectedItem.category}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Տարածք</span>
                      <span className="font-semibold">{selectedItem.location}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Ամսաթիվ</span>
                      <span className="font-semibold">{selectedItem.date}</span>
                    </div>
                  </div>
                </>
              ) : (
                <form onSubmit={saveEdit} className="space-y-4">
                  <h3 className="text-lg font-bold">Խմբագրել հայտարարությունը</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Տեսակ</label>
                      <select
                        value={editForm.type}
                        onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                        className="w-full border rounded-lg px-3 py-2 bg-white"
                      >
                        <option value="lost">Կորած</option>
                        <option value="found">Գտնված</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Կարգավիճակ</label>
                      <select
                        value={editForm.status}
                        onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                        className="w-full border rounded-lg px-3 py-2 bg-white"
                      >
                        <option value="active">Ակտիվ</option>
                        <option value="closed">Փակված</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Վերնագիր</label>
                    <input
                      type="text"
                      required
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Նկարագրություն</label>
                    <textarea
                      rows="3"
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Կատեգորիա</label>
                      <select
                        value={editForm.category}
                        onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                        className="w-full border rounded-lg px-3 py-2 bg-white"
                      >
                        {CATEGORIES.filter((c) => c !== 'Բոլորը').map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Տարածք</label>
                      <select
                        value={editForm.location}
                        onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                        className="w-full border rounded-lg px-3 py-2 bg-white"
                      >
                        {LOCATIONS.filter((l) => l !== 'Բոլորը').map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Ամսաթիվ</label>
                      <input
                        type="date"
                        value={editForm.date}
                        onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                    >
                      Չեղարկել
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                    >
                      Պահպանել փոփոխությունները
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-indigo-500">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                Հնարավոր համընկնումներ ({currentMatches.length})
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Ցուցադրվում են հակառակ տեսակի ակտիվ հայտարարությունները՝ նույն կատեգորիայով (
                {selectedItem.category}) և նույն տարածքում ({selectedItem.location})։
              </p>

              {selectedItem.status === 'closed' ? (
                <div className="p-4 bg-gray-100 rounded-lg text-sm text-gray-600">
                  Այս հայտարարությունը փակված է, ուստի համընկնումներ չեն հաշվարկվում։
                </div>
              ) : currentMatches.length === 0 ? (
                <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-500">
                  Այս պահին համընկնումներ չեն գտնվել։
                </div>
              ) : (
                <div className="space-y-3">
                  {currentMatches.map((match) => (
                    <div
                      key={match.id}
                      className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-indigo-50/40"
                    >
                      <div>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded mr-2 ${
                            match.type === 'lost'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {match.type === 'lost' ? 'Կորած' : 'Գտնված'}
                        </span>
                        <span className="text-xs text-gray-500">{match.date}</span>
                        <h4 className="font-bold mt-1">{match.title}</h4>
                        <p className="text-sm text-gray-600">{match.description}</p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedId(match.id);
                          setIsEditing(false);
                        }}
                        className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 shrink-0"
                      >
                        Դիտել
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'add' && (
          <form onSubmit={handleAddItem} className="bg-white p-6 rounded-xl shadow-sm space-y-4">
            <h2 className="text-xl font-bold mb-2">Գրանցել նոր հայտարարություն</h2>

            <div>
              <label className="block text-sm font-medium mb-1">Հայտարարության տեսակ</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="type"
                    value="lost"
                    checked={newType === 'lost'}
                    onChange={(e) => setNewType(e.target.value)}
                  />
                  <span>Կորած իր</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="type"
                    value="found"
                    checked={newType === 'found'}
                    onChange={(e) => setNewType(e.target.value)}
                  />
                  <span>Գտնված իր</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Վերնագիր *</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Օրինակ՝ Կորել են մեքենայի բանալիներ"
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Նկարագրություն</label>
              <textarea
                rows="3"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Մանրամասներ իրի վերաբերյալ..."
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Կատեգորիա</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 bg-white"
                >
                  {CATEGORIES.filter((c) => c !== 'Բոլորը').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Տարածք</label>
                <select
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 bg-white"
                >
                  {LOCATIONS.filter((l) => l !== 'Բոլորը').map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Ամսաթիվ</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('list')}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Չեղարկել
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Պահպանել
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
