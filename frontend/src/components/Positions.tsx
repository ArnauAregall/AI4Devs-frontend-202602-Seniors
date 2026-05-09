import React, { useEffect, useState } from 'react';
import { Card, Container, Row, Col, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { getPositions, Position } from '../services/positionService';

const STATUS_LABELS: Record<string, { label: string; badge: string }> = {
    Open: { label: 'Abierto', badge: 'bg-warning text-dark' },
    Filled: { label: 'Contratado', badge: 'bg-success' },
    Closed: { label: 'Cerrado', badge: 'bg-danger' },
    Draft: { label: 'Borrador', badge: 'bg-secondary' },
};

const getStatusDisplay = (status: string) =>
    STATUS_LABELS[status] ?? { label: status, badge: 'bg-secondary' };

const formatDeadline = (deadline: string | null): string => {
    if (!deadline) return '—';
    return new Date(deadline).toLocaleDateString('es-ES');
};

const Positions: React.FC = () => {
    const navigate       = useNavigate();
    const [positions, setPositions]         = useState<Position[]>([]);
    const [loading, setLoading]             = useState<boolean>(true);
    const [error, setError]                 = useState<string | null>(null);
    const [titleFilter, setTitleFilter]     = useState<string>('');
    const [statusFilter, setStatusFilter]   = useState<string>('');

    useEffect(() => {
        const fetchPositions = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await getPositions();
                setPositions(data);
            } catch {
                setError('Error al cargar las posiciones. Por favor, inténtalo de nuevo.');
            } finally {
                setLoading(false);
            }
        };

        fetchPositions();
    }, []);

    const filtered = positions.filter((p) => {
        const matchesTitle = p.title.toLowerCase().includes(titleFilter.toLowerCase());
        const matchesStatus = !statusFilter || p.status === statusFilter;
        return matchesTitle && matchesStatus;
    });

    return (
        <Container as="main" className="mt-5">
            <h1 className="text-center mb-4 h2">Posiciones</h1>
            <div aria-live="polite" className="visually-hidden">
                {filtered.length} posición{filtered.length !== 1 ? 'es' : ''} encontrada{filtered.length !== 1 ? 's' : ''}
            </div>
            <Row className="mb-4">
                <Col md={4}>
                    <Form.Label htmlFor="title-filter" className="visually-hidden">
                        Buscar por título
                    </Form.Label>
                    <Form.Control
                        id="title-filter"
                        type="text"
                        placeholder="Buscar por título"
                        value={titleFilter}
                        onChange={(e) => setTitleFilter(e.target.value)}
                    />
                </Col>
                <Col md={4}>
                    <Form.Label htmlFor="status-filter" className="visually-hidden">
                        Filtrar por estado
                    </Form.Label>
                    <Form.Control
                        id="status-filter"
                        as="select"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="">Estado</option>
                        <option value="Open">Abierto</option>
                        <option value="Filled">Contratado</option>
                        <option value="Closed">Cerrado</option>
                        <option value="Draft">Borrador</option>
                    </Form.Control>
                </Col>
            </Row>

            {loading && (
                <div className="text-center mt-5">
                    <Spinner animation="border" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </Spinner>
                </div>
            )}

            {error && <Alert variant="danger">{error}</Alert>}

            {!loading && !error && (
                <Row>
                    {filtered.length === 0 ? (
                        <Col>
                            <p className="text-muted text-center">No se encontraron posiciones.</p>
                        </Col>
                    ) : (
                        filtered.map((position) => {
                            const { label, badge } = getStatusDisplay(position.status);
                            return (
                                <Col md={4} key={position.id} className="mb-4">
                                    <Card className="shadow-sm">
                                        <Card.Body>
                                            <Card.Title>{position.title}</Card.Title>
                                            <Card.Text>
                                                <strong>Ubicación:</strong> {position.location}
                                                <br />
                                                <strong>Deadline:</strong>{' '}
                                                {formatDeadline(position.applicationDeadline)}
                                            </Card.Text>
                                            <span className={`badge ${badge}`}>
                                                {label}
                                            </span>
                                            <div className="d-flex justify-content-between mt-3">
                                                <Button
                                                    variant="primary"
                                                    onClick={() =>
                                                        navigate(`/positions/${position.id}/kanban`)
                                                    }
                                                >
                                                    Ver proceso
                                                </Button>
                                                <Button variant="secondary">Editar</Button>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            );
                        })
                    )}
                </Row>
            )}
        </Container>
    );
};

export default Positions;