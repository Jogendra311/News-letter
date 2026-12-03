<?php
declare(strict_types=1);

namespace Portal\Controllers;

use Portal\Core\AuditLogger;
use Portal\Core\Request;
use Portal\Core\Response;
use Portal\Core\Validator;
use Portal\Services\TemplateService;

final class TemplateController
{
    private TemplateService $service;

    public function __construct()
    {
        $this->service = new TemplateService();
    }

    public function index(Request $req): void
    {
        Response::json(['items' => $this->service->list($req->query)]);
    }

    public function show(Request $req, array $params): void
    {
        $id = $this->requireUuid($params['id'] ?? '');
        Response::json($this->service->get($id));
    }

    public function create(Request $req): void
    {
        $payload = Validator::validateTemplatePayload($req->body(), false);
        $tpl = $this->service->create($payload);
        AuditLogger::log('template', $tpl['id'], 'create', ['name' => $tpl['templateName']], $req);
        Response::json($tpl, 201);
    }

    public function update(Request $req, array $params): void
    {
        $id = $this->requireUuid($params['id'] ?? '');
        $payload = Validator::validateTemplatePayload($req->body(), true);
        $tpl = $this->service->update($id, $payload);
        AuditLogger::log('template', $id, 'update', ['name' => $tpl['templateName']], $req);
        Response::json($tpl);
    }

    public function destroy(Request $req, array $params): void
    {
        $id = $this->requireUuid($params['id'] ?? '');
        $this->service->delete($id);
        AuditLogger::log('template', $id, 'delete', [], $req);
        Response::json(['deleted' => true, 'id' => $id]);
    }

    public function duplicate(Request $req, array $params): void
    {
        $id = $this->requireUuid($params['id'] ?? '');
        $copy = $this->service->duplicate($id);
        AuditLogger::log('template', $copy['id'], 'duplicate', ['sourceId' => $id], $req);
        Response::json($copy, 201);
    }

    public function createDocument(Request $req, array $params): void
    {
        $id = $this->requireUuid($params['id'] ?? '');
        $doc = $this->service->createDocument($id, $req->body());
        AuditLogger::log('document', $doc['id'], 'create_from_template', ['templateId' => $id], $req);
        Response::json($doc, 201);
    }

    private function requireUuid(string $id): string
    {
        if (!Validator::isUuid($id)) {
            Response::error('Invalid template identifier.', 400);
        }
        return $id;
    }
}
