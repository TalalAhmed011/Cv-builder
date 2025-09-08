<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class CvController extends AbstractController
{
    #[Route('/cv-builder', name: 'cv_builder')]
    public function builder(): Response
    {
        // Render the CV builder form
        return $this->render('cv/builder.html.twig');
    }
}
