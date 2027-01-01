'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function CategoryGrid({ settings = {} }) {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/categories')
            .then(res => res.json())
            .then(data => {
                setCategories(data.categories || []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const sections = [
        {
            title: settings.catTitle || 'Shop by Collection',
            type: 'collection',
            items: categories.length > 0 ? categories : [
                { id: 1, name: 'Floral', slug: 'floral', image: '/icons/floral.svg' },
                { id: 2, name: 'Woody', slug: 'woody', image: '/icons/woody.svg' },
                { id: 3, name: 'Citrus', slug: 'citrus', image: '/icons/citrus.svg' },
                { id: 4, name: 'Oriental', slug: 'oriental', image: '/icons/oriental.svg' },
                { id: 5, name: 'Fresh', slug: 'fresh', image: '/icons/fresh.svg' },
            ]
        },
        {
            title: 'Shop by Intensity',
            type: 'intensity',
            items: [
                { id: 'p', name: 'Parfum', subtitle: '20–30%', slug: 'parfum', image: '/images/intensity/parfum.jpg', isPhoto: true },
                { id: 'edp', name: 'Eau de Parfum', subtitle: '15–20%', slug: 'edp', image: '/images/intensity/edp.jpg', isPhoto: true },
                { id: 'edt', name: 'Eau de Toilette', subtitle: '5–15%', slug: 'edt', image: '/images/intensity/edt.jpg', isPhoto: true },
                { id: 'c', name: 'Cologne', subtitle: '2–5%', slug: 'cologne', image: '/images/intensity/cologne.jpg', isPhoto: true },
            ]
        }
    ];

    if (loading) {
        return (
            <section className="section bg-white">
                <div className="container">
                    <div className="circle-grid">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="circle-item">
                                <div className="circle-icon skeleton" style={{ border: 'none' }}></div>
                                <div className="skeleton" style={{ height: '12px', width: '60px' }}></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="section bg-white">
            <div className="container">
                {sections.map((section, idx) => (
                    <div key={idx} className="shop-section">
                        <h2 className="shop-section-title">{section.title}</h2>
                        <div className="circle-grid">
                            {section.items.map((item) => {
                                const href = section.type === 'intensity'
                                    ? `/products?intensity=${item.slug}`
                                    : `/products?category=${item.slug}`;
                                const isPhoto = item.isPhoto || (item.image && !item.image.endsWith('.svg'));
                                return (
                                    <Link
                                        key={item.id}
                                        href={href}
                                        className="circle-item"
                                    >
                                        <div className={`circle-icon ${isPhoto ? 'circle-icon-photo' : ''}`}>
                                            {item.image ? (
                                                <img src={item.image} alt={item.name} />
                                            ) : (
                                                <div className="circle-placeholder">
                                                    {item.name.charAt(0)}
                                                </div>
                                            )}
                                        </div>
                                        <span className="circle-name">{item.name}</span>
                                        {item.subtitle && (
                                            <span className="circle-meta">{item.subtitle}</span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
