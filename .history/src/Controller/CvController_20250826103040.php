<!-- <?php

// namespace App\Controller;
// use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
// use Symfony\Component\HttpFoundation\Request;  // <-- needed for POST data
// use Symfony\Component\HttpFoundation\Response;
// use Symfony\Component\Routing\Annotation\Route;

// class CvController extends AbstractController
// {
//     #[Route('/cv-builder', name: 'cv_builder')]
//     public function builder(): Response
//     {
//         // Render the CV builder form
//         return $this->render('cv/builder.html.twig');
//     }

//     #[Route('/cv-preview', name: 'cv_preview', methods: ['POST'])]
//     public function preview(Request $request): Response
//     {
//         $data = $request->request->all();

//         return $this->render('cv/preview.html.twig', [
//             'data' => $data,
//         ]);
//     }
// } -->
<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class CvController extends AbstractController
{
    #[Route('/cv', name: 'cv')]
    public function index(): Response
    {
        return $this->render('cv.twig');
    }
}
